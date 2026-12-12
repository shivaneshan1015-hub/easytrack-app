import { useState } from 'react';
import { notify } from '../../lib/dialogs';
import { isNetworkError } from '../../lib/syncEngine';
import { enqueueAction } from '../../lib/offlineStore';

export default function useBooking({ addToast, profile, setShopSearchText, supabase }) {
  const [shops, setShops] = useState([]);

  const [selectedShop, setSelectedShop] = useState('');

  const [selectedShopData, setSelectedShopData] = useState(null);

  const [isNewShop, setIsNewShop] = useState(false);

  const [newShopName, setNewShopName] = useState('');

  const [whatsappNumber, setWhatsappNumber] = useState('');

  const [gpsCoordinates, setGpsCoordinates] = useState({ lat: null, lng: null });

  const [gpsStatus, setGpsStatus] = useState('Not Anchored');

  const [productCatalog, setProductCatalog] = useState([]);

  const [orderItems, setOrderItems] = useState([{ productId: '', quantity: 1 }]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [shopGpsStatus, setShopGpsStatus] = useState('');

  const [isCapturingShopGps, setIsCapturingShopGps] = useState(false);

  const [shopCreditInfo, setShopCreditInfo] = useState(null);

  const [shopLastOrder, setShopLastOrder] = useState(null);

  const [shopPriceOverrides, setShopPriceOverrides] = useState({});

  const [bookingStep, setBookingStep] = useState(1);

  const [activeAgentsList, setActiveAgentsList] = useState([]);

  const [podSignatureUrl, setPodSignatureUrl] = useState('');

  const [isListeningVoice, setIsListeningVoice] = useState(false);

  const startVoiceSearch = () => {
      if (typeof window === 'undefined') return;
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) return notify('Voice recognition is not supported in this browser.');
      
      try {
        const recognition = new SpeechRecognition();
        recognition.lang = 'en-IN';
        recognition.onstart = () => setIsListeningVoice(true);
        recognition.onend = () => setIsListeningVoice(false);
        recognition.onresult = (event) => {
          const transcript = event.results[0][0].transcript;
          setShopSearchText(transcript);
        };
        recognition.start();
      } catch (e) {
        console.error(e);
        setIsListeningVoice(false);
      }
    };

  const [ownerUpiId, setOwnerUpiId] = useState('');

  const [ownerCompanyName, setOwnerCompanyName] = useState('EasyTrack');

  const [showUpiQr, setShowUpiQr] = useState(false);

  const [bookingProductSearch, setBookingProductSearch] = useState('');

  const [lastSubmittedOrder, setLastSubmittedOrder] = useState(null);

  async function loadInitialData() {
      const { data: shopData, error: shopErr } = await supabase.from('shops').select('id, name, latitude, longitude, phone_number, credit_limit');
      if (shopData) {
        setShops(shopData);
        try { localStorage.setItem('et_shops_cache_v1', JSON.stringify({ shops: shopData, cachedAt: Date.now() })); } catch (_) {}
      } else if (shopErr) {
        try {
          const cached = JSON.parse(localStorage.getItem('et_shops_cache_v1') || 'null');
          if (cached?.shops) setShops(cached.shops);
        } catch (_) {}
      }
      const { data: prodData, error: prodErr } = await supabase.from('products').select('id, name, unit_price, inventory_stock').eq('is_active', true);
      if (prodData) {
        setProductCatalog(prodData);
        try { localStorage.setItem('et_products_cache_v1', JSON.stringify({ products: prodData, cachedAt: Date.now() })); } catch (_) {}
      } else if (prodErr) {
        // Offline: reuse the last catalogue so orders can still be booked and queued.
        try {
          const cached = JSON.parse(localStorage.getItem('et_products_cache_v1') || 'null');
          if (cached?.products) setProductCatalog(cached.products);
        } catch (_) {}
      }
      try {
        const res = await fetch('/api/settings/public');
        if (res.ok) {
          const settings = await res.json();
          if (settings.upi_id) setOwnerUpiId(settings.upi_id);
          if (settings.company_name) setOwnerCompanyName(settings.company_name);
        }
      } catch (_) {}
    }

  const handleShopSelect = async (shopId) => {
      setSelectedShop(shopId);
      setShopGpsStatus('');
      setShopCreditInfo(null);
      setShopLastOrder(null);
      setShopPriceOverrides({});
      setOrderItems([{ productId: '', quantity: 1 }]);
      if (!shopId) { setSelectedShopData(null); return; }
      const found = shops.find(s => s.id === shopId);
      setSelectedShopData(found || null);
      if (!found) return;

      const [{ data: openTx }, { data: lastOrder }, { data: priceOverrides }] = await Promise.all([
        supabase.from('transactions').select('bill_amount').eq('shop_id', shopId).neq('status', 'delivered'),
        supabase.from('transactions').select('bill_amount, created_at').eq('shop_id', shopId).order('created_at', { ascending: false }).limit(1).maybeSingle(),
        supabase.from('shop_product_prices').select('product_id, price').eq('shop_id', shopId),
      ]);
      const creditLimit = parseFloat(found.credit_limit || 0);
      const creditUsed = (openTx || []).reduce((s, tx) => s + parseFloat(tx.bill_amount || 0), 0);
      setShopCreditInfo({ limit: creditLimit, used: creditUsed });
      if (lastOrder) {
        const daysAgo = Math.floor((Date.now() - new Date(lastOrder.created_at).getTime()) / 86400000);
        setShopLastOrder({ daysAgo, amount: parseFloat(lastOrder.bill_amount || 0) });
      }
      setShopPriceOverrides((priceOverrides || []).reduce((m, r) => { m[r.product_id] = parseFloat(r.price); return m; }, {}));
    };

  const captureShopGpsLocation = () => {
      if (!selectedShopData) return;
      setShopGpsStatus('Locating...');
      setIsCapturingShopGps(true);
      if (!navigator.geolocation) { setShopGpsStatus('GPS not supported.'); setIsCapturingShopGps(false); return; }
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          const { error } = await supabase.from('shops').update({ latitude: lat, longitude: lng }).eq('id', selectedShopData.id);
          if (error) { setShopGpsStatus('❌ Failed to save.'); }
          else {
            setShopGpsStatus(`✅ Location saved! (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
            setShops(shops.map(s => s.id === selectedShopData.id ? { ...s, latitude: lat, longitude: lng } : s));
            setSelectedShopData({ ...selectedShopData, latitude: lat, longitude: lng });
          }
          setIsCapturingShopGps(false);
        },
        () => { setShopGpsStatus('❌ Could not get location.'); setIsCapturingShopGps(false); },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    };

  const captureGpsLocation = () => {
      setGpsStatus('Locating...');
      if (!navigator.geolocation) { setGpsStatus('GPS Not Supported'); return; }
      navigator.geolocation.getCurrentPosition(
        (position) => { setGpsCoordinates({ lat: position.coords.latitude, lng: position.coords.longitude }); setGpsStatus('📍 GPS Anchor Locked'); },
        () => setGpsStatus('Failed to capture coordinates'),
        { enableHighAccuracy: true, timeout: 10000 }
      );
    };

  const handleItemChange = (index, field, value) => {
      const updatedItems = [...orderItems];
      updatedItems[index][field] = value;
      setOrderItems(updatedItems);
    };

  const selectProductForRow = (index, prodId) => {
      const prod = productCatalog.find(p => p.id === prodId);
      const price = shopPriceOverrides[prodId] ?? prod?.unit_price ?? 0;
      const updatedItems = [...orderItems];
      updatedItems[index] = { ...updatedItems[index], productId: prodId, price };
      setOrderItems(updatedItems);
    };

  const handleRowPriceChange = (index, rawValue) => {
      const item = orderItems[index];
      const prod = productCatalog.find(p => p.id === item.productId);
      const mrp = prod?.unit_price ?? Infinity;
      let price = parseFloat(rawValue);
      if (isNaN(price)) price = 0;
      if (price > mrp) price = mrp;
      handleItemChange(index, 'price', price);
    };

  const addOrderItemRow = () => setOrderItems([...orderItems, { productId: '', quantity: 1 }]);

  const removeOrderItemRow = (index) => {
      if (orderItems.length > 1) setOrderItems(orderItems.filter((_, idx) => idx !== index));
    };

  const incrementQty = (index) => {
      const item = orderItems[index];
      const prod = productCatalog.find(p => p.id === item.productId);
      const max = prod ? Math.max(1, prod.inventory_stock ?? Infinity) : Infinity;
      handleItemChange(index, 'quantity', Math.min(max, item.quantity + 1));
    };

  const decrementQty = (index) => {
      const item = orderItems[index];
      handleItemChange(index, 'quantity', Math.max(1, item.quantity - 1));
    };

  const orderErrorMessage = (err) => {
      const m = err?.message || '';
      if (m.includes('credit_limit_exceeded')) return 'Order blocked: this shop has reached its credit limit. Please collect payment before placing new orders.';
      if (m.includes('invalid_price')) return 'Invalid price: each price must be greater than 0 and cannot exceed the MRP.';
      if (m.includes('invalid_quantity')) return 'Invalid quantity: each quantity must be at least 1.';
      if (m.includes('empty_order')) return 'Add at least one product to the order.';
      if (m.includes('profile_not_found')) return 'Your profile could not be loaded. Please refresh and try again.';
      return `Order failed: ${m}`;
    };

  const placeOrderLegacy = async (shopId, total, items, priceLocks) => {
      const billNo = `ET-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
      const { data: txData, error: txErr } = await supabase.from('transactions')
        .insert([{ bill_number: billNo, shop_id: shopId, employee_name: profile.full_name, status: 'draft', bill_amount: total }])
        .select().single();
      if (txErr) { notify(orderErrorMessage(txErr)); return null; }
      const { error: itemsErr } = await supabase.from('transaction_items').insert(items.map(item => ({ transaction_id: txData.id, ...item })));
      if (itemsErr) {
        await supabase.from('transactions').delete().eq('id', txData.id);
        notify(`Order failed: ${itemsErr.message}`);
        return null;
      }
      if (priceLocks.length > 0) {
        await supabase.from('shop_product_prices')
          .upsert(priceLocks.map(lock => ({ shop_id: shopId, product_id: lock.product_id, price: lock.price })), { onConflict: 'shop_id,product_id' });
      }
      return billNo;
    };

  const handleSubmitOrder = async (e) => {
      e.preventDefault();
      if (!profile?.full_name) return notify('Your profile could not be loaded. Please refresh and try again.');
      if (orderItems.some(item => !item.productId)) return notify('Please select a product for every row.');
      for (const item of orderItems) {
        const prod = productCatalog.find(p => p.id === item.productId);
        const price = item.price ?? prod?.unit_price ?? 0;
        if (!(price > 0) || (prod && price > prod.unit_price)) {
          return notify(`Invalid price for ${prod?.name || 'a product'} — must be greater than 0 and cannot exceed the MRP.`);
        }
      }
      setIsSubmitting(true);
      let targetShopId = selectedShop;
      try {
        const offlineNow = typeof navigator !== 'undefined' && navigator.onLine === false;
        if (isNewShop) {
          if (offlineNow) throw new Error('You are offline. New shops can only be created online — pick an existing shop to queue this order.');
          if (!newShopName.trim()) throw new Error('Please enter a shop name.');
          const { data: shopData, error: shopErr } = await supabase.from('shops')
            .insert([{ name: newShopName.trim(), phone_number: whatsappNumber, latitude: gpsCoordinates.lat, longitude: gpsCoordinates.lng }])
            .select().single();
          if (shopErr) throw shopErr;
          targetShopId = shopData.id;
        }
        if (!targetShopId) throw new Error('Please select a shop.');
        let cumulativeBillSum = 0;
        const newPriceLocks = [];
        const formulatedItems = orderItems.map(item => {
          const prod = productCatalog.find(p => p.id === item.productId);
          const price = item.price ?? prod?.unit_price ?? 0;
          const rowSum = price * item.quantity;
          cumulativeBillSum += rowSum;
          if (isNewShop || shopPriceOverrides[item.productId] === undefined) {
            newPriceLocks.push({ product_id: item.productId, price });
          }
          return { product_id: item.productId, quantity: item.quantity, total_price: rowSum };
        });
        // Order rules (price cap, credit limit, bill numbering) are enforced in the database.
        // place_order() inserts the bill, its items and price locks atomically.
        const orderClientRef = crypto.randomUUID();
        const orderPayload = orderItems.map(item => {
          const prod = productCatalog.find(p => p.id === item.productId);
          return { product_id: item.productId, quantity: item.quantity, price: item.price ?? prod?.unit_price ?? 0 };
        });
        let placedBillNumber;
        let placeErr = null;
        if (offlineNow) {
          placeErr = new TypeError('offline');
        } else {
          const res = await supabase.rpc('place_order', { p_shop_id: targetShopId, p_items: orderPayload, p_client_ref: orderClientRef });
          placeErr = res.error;
          placedBillNumber = res.data?.bill_number;
        }
        if (placeErr) {
          if (isNetworkError(placeErr)) {
            // No signal: queue the order. The server applies the price cap, credit limit and bill
            // numbering when it syncs, and the client_ref makes a replay safe from duplicates.
            const queuedShopName = shops.find(s => s.id === targetShopId)?.name || '';
            await enqueueAction({ clientRef: orderClientRef, type: 'place_order', shopId: targetShopId, items: orderPayload, label: `Order · ${queuedShopName}` });
            placedBillNumber = 'Pending sync';
            addToast('⏳ Order saved offline — it will be placed when you are back online');
          } else {
            const missingFn = placeErr.code === 'PGRST202' || (/place_order/.test(placeErr.message || '') && /could not find|does not exist/i.test(placeErr.message || ''));
            if (!missingFn) {
              notify(orderErrorMessage(placeErr));
              setIsSubmitting(false);
              return;
            }
            // Migration 021 not applied yet: fall back to the legacy client-side flow.
            placedBillNumber = await placeOrderLegacy(targetShopId, cumulativeBillSum, formulatedItems, newPriceLocks);
            if (!placedBillNumber) { setIsSubmitting(false); return; }
          }
        }
        const shopName = isNewShop ? newShopName.trim() : (shops.find(s => s.id === targetShopId)?.name || '');
        setLastSubmittedOrder({
          billNumber: placedBillNumber,
          shopName,
          total: cumulativeBillSum,
          items: formulatedItems.map(item => {
            const prod = productCatalog.find(p => p.id === item.product_id);
            return { name: prod?.name || '—', qty: item.quantity, total: item.total_price };
          }),
        });
        setOrderItems([{ productId: '', quantity: 1 }]);
        setBookingProductSearch('');
        setNewShopName(''); setWhatsappNumber('');
        setGpsCoordinates({ lat: null, lng: null }); setGpsStatus('Not Anchored');
        setIsNewShop(false); setSelectedShop(''); setSelectedShopData(null); setShopGpsStatus('');
        setShopCreditInfo(null); setShopLastOrder(null); setShopPriceOverrides({});
        loadInitialData();
      } catch (err) { notify(err.message); }
      finally { setIsSubmitting(false); }
    };

  const selectedShopMissingGps = selectedShopData && !selectedShopData.latitude && !selectedShopData.longitude;

  const grandTotal = orderItems.reduce((sum, item) => {
      const prod = productCatalog.find(p => p.id === item.productId);
      return sum + (prod ? (item.price ?? prod.unit_price) * item.quantity : 0);
    }, 0);

  return {
    activeAgentsList,
    addOrderItemRow,
    bookingProductSearch,
    captureGpsLocation,
    captureShopGpsLocation,
    decrementQty,
    gpsStatus,
    grandTotal,
    handleRowPriceChange,
    handleShopSelect,
    handleSubmitOrder,
    incrementQty,
    isCapturingShopGps,
    isNewShop,
    isSubmitting,
    lastSubmittedOrder,
    loadInitialData,
    newShopName,
    orderItems,
    ownerCompanyName,
    ownerUpiId,
    productCatalog,
    removeOrderItemRow,
    selectProductForRow,
    selectedShop,
    selectedShopData,
    selectedShopMissingGps,
    setBookingProductSearch,
    setIsNewShop,
    setLastSubmittedOrder,
    setNewShopName,
    setPodSignatureUrl,
    setSelectedShop,
    setSelectedShopData,
    setShopCreditInfo,
    setShopGpsStatus,
    setShopLastOrder,
    setShopPriceOverrides,
    setShowUpiQr,
    setWhatsappNumber,
    shopCreditInfo,
    shopGpsStatus,
    shopLastOrder,
    shopPriceOverrides,
    shops,
    showUpiQr,
    whatsappNumber,
  };
}
