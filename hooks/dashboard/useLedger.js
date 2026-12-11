import { useState } from 'react';
import { notify } from '../../lib/dialogs';
import * as XLSX from 'xlsx';

export default function useLedger({ addToast, setIsLoading, setIsUpdating, supabase }) {
  const [historyOrders, setHistoryOrders] = useState([]);

  const [deliveryForm, setDeliveryForm] = useState(null);

  const [logPaymentForm, setLogPaymentForm] = useState(null);

  const [selectedBillLedger, setSelectedBillLedger] = useState(null);

  const [billPaymentHistory, setBillPaymentHistory] = useState([]);

  const [selectedPrintInvoice, setSelectedPrintInvoice] = useState(null);

  const [isReadyToPrint, setIsReadyToPrint] = useState(false);

  const [ledgerSearch, setLedgerSearch] = useState('');

  const [ledgerStatusFilter, setLedgerStatusFilter] = useState('all');

  const [ledgerAgentFilter, setLedgerAgentFilter] = useState('all');

  async function loadHistoryLedger() {
      setIsLoading(true);
      const { data } = await supabase.from('transactions')
        .select(`id, bill_number, employee_name, bill_amount, amount_received, pending_amount, status, payment_mode, delivered_at, shops ( id, name, phone_number )`)
        .in('status', ['approved', 'delivered']).order('created_at', { ascending: false });
      if (data) setHistoryOrders(data);
      setIsLoading(false);
    }

  async function loadBillPayments(order) {
      setIsLoading(true);
      setSelectedBillLedger(order);
      const { data } = await supabase.from('bill_payments')
        .select('amount, payment_mode, paid_at')
        .eq('transaction_id', order.id).order('paid_at', { ascending: true });
      if (data) setBillPaymentHistory(data);
      setIsLoading(false);
    }

  async function fetchAndPrintInvoice(order) {
      setIsLoading(true);
      setIsReadyToPrint(false);
      const { data, error } = await supabase.from('transaction_items')
        .select(`quantity, total_price, products ( name, unit_price )`)
        .eq('transaction_id', order.id);
      if (error) { notify("Failed to load invoice."); setIsLoading(false); return; }
      setSelectedPrintInvoice({ ...order, items: data || [] });
      setIsReadyToPrint(true);
      setIsLoading(false);
    }

  function exportLedgerExcel() {
      const rows = historyOrders.map(o => ({
        'Bill No': o.bill_number || '',
        'Shop': o.shops?.name || '',
        'Agent': o.employee_name || '',
        'Date': o.delivered_at
          ? new Date(o.delivered_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
          : new Date(o.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
        'Bill Amount (INR)': parseFloat(o.bill_amount || 0),
        'Collected (INR)': parseFloat(o.amount_received || 0),
        'Pending (INR)': parseFloat(o.pending_amount || 0),
        'Payment Mode': o.payment_mode || '',
        'Status': o.status === 'delivered' ? (parseFloat(o.pending_amount) <= 0 ? 'Settled' : 'Credit') : 'En Route',
      }));
      const ws = XLSX.utils.json_to_sheet(rows);
      ws['!cols'] = [12, 20, 16, 14, 18, 16, 14, 14, 10].map(w => ({ wch: w }));
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Dispatched Ledger');
      XLSX.writeFile(wb, `EasyTrack_Ledger_${new Date().toISOString().split('T')[0]}.xlsx`);
    }

  function exportLedgerPdf() {
      const rows = historyOrders.map((o, i) => {
        const settled = o.status === 'delivered' && parseFloat(o.pending_amount) <= 0;
        const credit = o.status === 'delivered' && parseFloat(o.pending_amount) > 0;
        const statusLabel = settled ? 'Settled' : credit ? 'Credit' : 'En Route';
        const statusColor = settled ? '#15803d' : credit ? '#991b1b' : '#854d0e';
        const date = o.delivered_at
          ? new Date(o.delivered_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
          : new Date(o.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
        return `<tr style="background:${i % 2 === 0 ? '#fff' : '#f8fafc'}">
          <td>${o.bill_number || ''}</td>
          <td>${o.shops?.name || ''}</td>
          <td>${o.employee_name || ''}</td>
          <td>${date}</td>
          <td style="text-align:right">₹${parseFloat(o.bill_amount || 0).toLocaleString('en-IN')}</td>
          <td style="text-align:right;color:#16a34a">₹${parseFloat(o.amount_received || 0).toLocaleString('en-IN')}</td>
          <td style="text-align:right;color:#dc2626">₹${parseFloat(o.pending_amount || 0).toLocaleString('en-IN')}</td>
          <td>${o.payment_mode || ''}</td>
          <td style="color:${statusColor};font-weight:bold">${statusLabel}</td>
        </tr>`;
      }).join('');
      const win = window.open('', '_blank');
      win.document.write(`<!DOCTYPE html><html><head><title>EasyTrack Ledger</title>
      <style>body{font-family:Arial,sans-serif;padding:20px;color:#0f172a}h1{font-size:18px;margin-bottom:4px}p.sub{font-size:12px;color:#64748b;margin:0 0 16px}
      table{width:100%;border-collapse:collapse;font-size:12px}th{background:#0f172a;color:#fff;padding:8px 10px;text-align:left}td{padding:7px 10px;border-bottom:1px solid #e2e8f0}
      @media print{body{padding:10px}.no-print{display:none}}</style></head><body>
      <h1>EasyTrack — Dispatched Ledger</h1>
      <p class="sub">Generated: ${new Date().toLocaleString('en-IN')} &nbsp;|&nbsp; ${historyOrders.length} records</p>
      <table><thead><tr><th>Bill No</th><th>Shop</th><th>Agent</th><th>Date</th><th>Amount</th><th>Collected</th><th>Pending</th><th>Mode</th><th>Status</th></tr></thead>
      <tbody>${rows}</tbody></table>
      <script>window.onload=()=>window.print()</script></body></html>`);
      win.document.close();
    }

  const handleFinalizeDelivery = async (transactionId, totalBill, amountReceived, paymentMode) => {
      if (isNaN(amountReceived) || amountReceived < 0) return notify('Invalid amount.');
      setIsUpdating(true);
      try {
        const { error } = await supabase.from('transactions').update({
          status: 'delivered', amount_received: amountReceived,
          pending_amount: totalBill - amountReceived, payment_mode: paymentMode,
          delivered_at: new Date().toISOString()
        }).eq('id', transactionId);
        if (error) throw error;
        if (amountReceived > 0) {
          await supabase.from('bill_payments').insert({ transaction_id: transactionId, amount: amountReceived, payment_mode: paymentMode });
        }
        addToast('✅ Delivery settled!'); loadHistoryLedger();
      } catch (err) { notify('Failed.'); } finally { setIsUpdating(false); }
    };

  const handleLogPayment = async () => {
      const amt = parseFloat(logPaymentForm.amount);
      if (isNaN(amt) || amt <= 0) return notify('Enter a valid amount.');
      const order = historyOrders.find(o => o.id === logPaymentForm.orderId);
      if (!order) return;
      const currentReceived = parseFloat(order.amount_received || 0);
      const remaining = parseFloat(order.bill_amount) - currentReceived;
      if (amt > remaining) return notify(`Cannot exceed outstanding amount ₹${remaining.toLocaleString('en-IN')}`);
      setIsUpdating(true);
      try {
        const newReceived = currentReceived + amt;
        const newPending = Math.max(0, parseFloat(order.bill_amount) - newReceived);
        const { error } = await supabase.from('transactions').update({
          amount_received: newReceived,
          pending_amount: newPending,
          payment_mode: logPaymentForm.mode,
        }).eq('id', logPaymentForm.orderId);
        if (error) throw error;
        await supabase.from('bill_payments').insert({ transaction_id: logPaymentForm.orderId, amount: amt, payment_mode: logPaymentForm.mode });
        addToast(`✅ ₹${amt.toLocaleString('en-IN')} logged — Pending: ₹${newPending.toLocaleString('en-IN')}`);
        setLogPaymentForm(null);
        loadHistoryLedger();
      } catch (err) { notify('Failed: ' + err.message); }
      finally { setIsUpdating(false); }
    };

  const filteredLedger = (() => {
      let result = historyOrders;
      if (ledgerSearch.trim()) {
        const q = ledgerSearch.toLowerCase();
        result = result.filter(o =>
          (o.bill_number || '').toLowerCase().includes(q) ||
          (o.shops?.name || '').toLowerCase().includes(q) ||
          (o.employee_name || '').toLowerCase().includes(q)
        );
      }
      if (ledgerStatusFilter !== 'all') {
        result = result.filter(o => {
          if (ledgerStatusFilter === 'enroute') return o.status === 'approved';
          if (ledgerStatusFilter === 'credit')  return o.status === 'delivered' && parseFloat(o.pending_amount) > 0;
          if (ledgerStatusFilter === 'settled') return o.status === 'delivered' && parseFloat(o.pending_amount) <= 0;
          return true;
        });
      }
      if (ledgerAgentFilter !== 'all') {
        result = result.filter(o => o.employee_name === ledgerAgentFilter);
      }
      return result;
    })();

  return {
    billPaymentHistory,
    deliveryForm,
    exportLedgerExcel,
    exportLedgerPdf,
    fetchAndPrintInvoice,
    filteredLedger,
    handleFinalizeDelivery,
    handleLogPayment,
    historyOrders,
    isReadyToPrint,
    ledgerAgentFilter,
    ledgerSearch,
    ledgerStatusFilter,
    loadBillPayments,
    loadHistoryLedger,
    logPaymentForm,
    selectedBillLedger,
    selectedPrintInvoice,
    setDeliveryForm,
    setIsReadyToPrint,
    setLedgerAgentFilter,
    setLedgerSearch,
    setLedgerStatusFilter,
    setLogPaymentForm,
    setSelectedBillLedger,
    setSelectedPrintInvoice,
  };
}
