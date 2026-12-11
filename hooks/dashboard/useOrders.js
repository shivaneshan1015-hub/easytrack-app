import { useState } from 'react';
import { notify } from '../../lib/dialogs';
import * as XLSX from 'xlsx';

export default function useOrders({ addToast, allActiveProducts, financials, loadMasterProducts, profile, selectedShopFilter, setIsLoading, supabase }) {
  const [pendingOrders, setPendingOrders] = useState([]);

  const [selectedOrder, setSelectedOrder] = useState(null);

  const [selectedAgentForOrder, setSelectedAgentForOrder] = useState('');

  const [orderItems, setOrderItems] = useState([]);

  const [isUpdating, setIsUpdating] = useState(false);

  const [emailModal, setEmailModal] = useState(null);

  const [emailRecipient, setEmailRecipient] = useState('');

  const [isSendingEmail, setIsSendingEmail] = useState(false);

  const [restockModal, setRestockModal] = useState(null);

  const [restockQty, setRestockQty] = useState('');

  const [briefing, setBriefing] = useState(null);

  const [creditAlerts, setCreditAlerts] = useState([]);

  async function loadPendingOrders() {
      setIsLoading(true);
      const { data } = await supabase.from('transactions')
        .select(`id, bill_number, employee_name, bill_amount, created_at, shops ( id, name, phone_number )`)
        .eq('status', 'draft').order('created_at', { ascending: false });
      if (data) setPendingOrders(data);
      setIsLoading(false);
    }

  async function loadDailyBriefing() {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);

      const [dispatchedRes, collectedRes, outstandingRes] = await Promise.all([
        supabase.from('transactions').select('id', { count: 'exact' }).eq('status', 'approved'),
        supabase.from('transactions')
          .select('amount_received')
          .eq('status', 'delivered')
          .gte('delivered_at', todayStart.toISOString()),
        supabase.from('transactions')
          .select('bill_number, bill_amount, pending_amount, created_at, shops(name)')
          .eq('status', 'delivered')
          .gt('pending_amount', 0),
      ]);

      const dispatchedCount = dispatchedRes.count || 0;
      const collectedToday = (collectedRes.data || []).reduce((s, t) => s + parseFloat(t.amount_received || 0), 0);
      const outstandingBills = outstandingRes.data || [];
      const totalOutstanding = outstandingBills.reduce((s, t) => s + parseFloat(t.pending_amount || 0), 0);
      const uniqueShops = new Set(outstandingBills.map(b => b.shops?.name)).size;

      const fifteenDaysAgo = new Date();
      fifteenDaysAgo.setDate(fifteenDaysAgo.getDate() - 15);
      const urgent = outstandingBills
        .filter(b => new Date(b.created_at) < fifteenDaysAgo)
        .sort((a, b) => parseFloat(b.pending_amount) - parseFloat(a.pending_amount))
        .slice(0, 3);

      const hour = new Date().getHours();
      const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

      setBriefing({ dispatchedCount, collectedToday, totalOutstanding, uniqueShops, urgent, greeting });
    }

  async function loadCreditAlerts() {
      const [{ data: shops }, { data: openTx }, { data: partialTx }] = await Promise.all([
        supabase.from('shops').select('id, name, credit_limit').gt('credit_limit', 0),
        supabase.from('transactions').select('shop_id, bill_amount').in('status', ['draft', 'approved']),
        supabase.from('transactions').select('shop_id, pending_amount').eq('status', 'delivered').gt('pending_amount', 0),
      ]);
      const alerts = (shops || []).map(shop => {
        const openUsed = (openTx || []).filter(t => t.shop_id === shop.id).reduce((s, t) => s + parseFloat(t.bill_amount || 0), 0);
        const partialUsed = (partialTx || []).filter(t => t.shop_id === shop.id).reduce((s, t) => s + parseFloat(t.pending_amount || 0), 0);
        const creditUsed = openUsed + partialUsed;
        const limit = parseFloat(shop.credit_limit);
        const pct = limit > 0 ? (creditUsed / limit) * 100 : 0;
        return { ...shop, creditUsed, limit, pct };
      }).filter(s => s.pct >= 80).sort((a, b) => b.pct - a.pct);
      setCreditAlerts(alerts);
    }

  const handleReviewClick = async (order) => {
      setSelectedOrder(order);
      // Load existing order items
      const { data } = await supabase.from('transaction_items')
        .select(`id, quantity, total_price, products ( id, name, unit_price, inventory_stock )`)
        .eq('transaction_id', order.id);

      if (data) {
        // For each item, fetch the LATEST stock from products table
        const itemsWithLiveStock = await Promise.all(data.map(async (item) => {
          const { data: liveProduct } = await supabase
            .from('products')
            .select('inventory_stock, is_active')
            .eq('id', item.products?.id)
            .single();
          return {
            ...item,
            // Preserve whatever this line was actually sold at (MRP or a negotiated shop rate) —
            // must NOT be re-derived from products.unit_price, which can drift from the sale price.
            unit_price_used: item.quantity > 0 ? item.total_price / item.quantity : (item.products?.unit_price || 0),
            products: {
              ...item.products,
              inventory_stock: liveProduct ? liveProduct.inventory_stock : 0
            }
          };
        }));
        setOrderItems(itemsWithLiveStock);
      }
    };

  const handleAddProductToOrder = async (productId) => {
      if (!productId) return;
      const prod = allActiveProducts.find(p => p.id === productId);
      if (!prod) return;
      // Check if already in order
      const existing = orderItems.find(item => item.products?.id === productId);
      if (existing) return notify(`${prod.name} is already in this order. Update the quantity instead.`);
      // Respect a locked shop price if one exists for this product, else fall back to MRP
      let unitPrice = prod.unit_price;
      const shopId = selectedOrder?.shops?.id;
      if (shopId) {
        const { data: override } = await supabase.from('shop_product_prices')
          .select('price').eq('shop_id', shopId).eq('product_id', productId).maybeSingle();
        if (override) unitPrice = parseFloat(override.price);
      }
      // Add as new item (no id means it will be inserted)
      setOrderItems([...orderItems, {
        id: null,
        isNew: true,
        product_id: productId,
        quantity: 1,
        total_price: unitPrice,
        unit_price_used: unitPrice,
        products: { id: productId, name: prod.name, unit_price: prod.unit_price, inventory_stock: prod.inventory_stock }
      }]);
    };

  const handleQuantityEdit = (index, newQty) => {
      const updated = [...orderItems];
      updated[index].quantity = parseInt(newQty) || 0;
      updated[index].total_price = (updated[index].unit_price_used ?? updated[index].products?.unit_price ?? 0) * updated[index].quantity;
      setOrderItems(updated);
    };

  const handleUpdateDraft = async () => {
      if (orderItems.some(item => item.quantity <= 0)) return notify('Quantity must be > 0.');
      setIsUpdating(true);
      try {
        let total = 0;
        for (const item of orderItems) {
          const lineTotal = (item.unit_price_used ?? item.products?.unit_price ?? 0) * item.quantity;
          total += lineTotal;
          if (item.isNew) {
            // Insert new item
            await supabase.from('transaction_items').insert([{
              transaction_id: selectedOrder.id,
              product_id: item.products?.id,
              quantity: item.quantity,
              total_price: lineTotal
            }]);
          } else {
            // Update existing item
            await supabase.from('transaction_items').update({ quantity: item.quantity, total_price: lineTotal }).eq('id', item.id);
          }
        }
        await supabase.from('transactions').update({ bill_amount: total }).eq('id', selectedOrder.id);
        addToast('✅ Order updated!'); loadPendingOrders();
        // Refresh order items
        const { data } = await supabase.from('transaction_items')
          .select(`id, quantity, total_price, products ( id, name, unit_price, inventory_stock )`)
          .eq('transaction_id', selectedOrder.id);
        if (data) setOrderItems(data.map(item => ({
          ...item,
          unit_price_used: item.quantity > 0 ? item.total_price / item.quantity : (item.products?.unit_price || 0),
        })));
      } catch (err) { console.error(err); } finally { setIsUpdating(false); }
    };

  const handleApproveAndRelease = async () => {
      if (!selectedAgentForOrder) return notify('Please assign an agent.');
      if (orderItems.some(item => item.quantity > (item.products?.inventory_stock || 0))) return notify('Quantity exceeds stock!');
      setIsUpdating(true);
      try {
        for (const item of orderItems) {
          await supabase.from('products').update({ inventory_stock: (item.products?.inventory_stock || 0) - item.quantity }).eq('id', item.products.id);
        }
        await supabase.from('transactions').update({ status: 'approved', employee_name: selectedAgentForOrder }).eq('id', selectedOrder.id);
        addToast(`✅ Released to ${selectedAgentForOrder}!`);
        setSelectedOrder(null); setSelectedAgentForOrder(''); loadPendingOrders();
      } catch (err) { notify('Error.'); } finally { setIsUpdating(false); }
    };

  const handleSendInvoiceEmail = async () => {
      if (!emailRecipient.trim()) return notify('Enter a recipient email address.');
      setIsSendingEmail(true);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const res = await fetch('/api/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
          body: JSON.stringify({ transactionId: emailModal.orderId, recipientEmail: emailRecipient.trim(), ownerId: profile?.id }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        addToast(`✅ Invoice emailed to ${emailRecipient}`);
        setEmailModal(null);
        setEmailRecipient('');
      } catch (err) {
        notify('Failed to send: ' + err.message);
      } finally {
        setIsSendingEmail(false);
      }
    };

  const handleRestock = async () => {
      if (!restockModal) return;
      const qty = parseInt(restockQty);
      if (isNaN(qty) || qty <= 0) return notify('Enter a valid quantity.');
      const newStock = restockModal.currentStock + qty;
      const { error } = await supabase.from('products').update({ inventory_stock: newStock }).eq('id', restockModal.id);
      if (error) return notify('Restock failed: ' + error.message);
      addToast(`✅ ${restockModal.name} restocked — new stock: ${newStock} units`);
      setRestockModal(null);
      setRestockQty('');
      loadMasterProducts();
    };

  function exportPendingBillsExcel() {
      const rows = (financials.shopPendingBills || [])
        .filter(b => selectedShopFilter === 'all' || b.shopName === selectedShopFilter)
        .map(b => ({
          'Bill No': b.billNumber,
          'Shop': b.shopName,
          'Date': b.date,
          'Bill Amount (INR)': parseFloat(b.total || 0),
          'Pending (INR)': parseFloat(b.pending || 0),
        }));
      const ws = XLSX.utils.json_to_sheet(rows);
      ws['!cols'] = [16, 22, 14, 18, 14].map(w => ({ wch: w }));
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Pending Bills');
      const shopLabel = selectedShopFilter === 'all' ? 'AllShops' : selectedShopFilter.replace(/[^a-z0-9]+/gi, '_');
      XLSX.writeFile(wb, `EasyTrack_PendingBills_${shopLabel}_${new Date().toISOString().split('T')[0]}.xlsx`);
    }

  return {
    briefing,
    creditAlerts,
    emailModal,
    emailRecipient,
    exportPendingBillsExcel,
    handleApproveAndRelease,
    handleQuantityEdit,
    handleRestock,
    handleReviewClick,
    handleSendInvoiceEmail,
    handleUpdateDraft,
    isSendingEmail,
    isUpdating,
    loadCreditAlerts,
    loadDailyBriefing,
    loadPendingOrders,
    orderItems,
    pendingOrders,
    restockModal,
    restockQty,
    selectedAgentForOrder,
    selectedOrder,
    setEmailModal,
    setEmailRecipient,
    setIsUpdating,
    setRestockModal,
    setRestockQty,
    setSelectedAgentForOrder,
    setSelectedOrder,
  };
}
