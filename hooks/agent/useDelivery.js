import { useState } from 'react';
import { notify } from '../../lib/dialogs';
import { isNetworkError } from '../../lib/syncEngine';
import { enqueueAction, setCachedOpenBills, getCachedOpenBills, enqueueDeliveryAction } from '../../lib/offlineStore';

export default function useDelivery({ addToast, productCatalog, profile, selectedEmployee, setShopSearchResults, setShopSearchText, supabase }) {
  const [showSignatureModal, setShowSignatureModal] = useState(false);

  const [showTransferModal, setShowTransferModal] = useState(false);

  const [selectedDeliveryShop, setSelectedDeliveryShop] = useState(null);

  const [pendingBills, setPendingBills] = useState([]);

  const [matchedOrder, setMatchedOrder] = useState(null);

  const [amountReceived, setAmountReceived] = useState('');

  const [paymentMode, setPaymentMode] = useState('Cash');

  const [isProcessingDelivery, setIsProcessingDelivery] = useState(false);

  const [isLoadingBills, setIsLoadingBills] = useState(false);

  const [outboxItems, setOutboxItems] = useState([]);

  const [isOfflineBillsView, setIsOfflineBillsView] = useState(false);

  const [todaysBeat, setTodaysBeat] = useState([]);

  const [deliveredBills, setDeliveredBills] = useState([]);

  const [returnFormBill, setReturnFormBill] = useState(null);

  const [returnItems, setReturnItems] = useState([]);

  const [returnType, setReturnType] = useState('return');

  const [returnReason, setReturnReason] = useState('');

  const [isSubmittingReturn, setIsSubmittingReturn] = useState(false);

  const [myTarget, setMyTarget] = useState(null);

  const [myMonthSales, setMyMonthSales] = useState(0);

  const [myMonthCollected, setMyMonthCollected] = useState(0);

  const [periodStats, setPeriodStats] = useState(null);

  const [periodView, setPeriodView] = useState('today');

  const [myDeliveredBills, setMyDeliveredBills] = useState([]);

  const [myReturns, setMyReturns] = useState([]);

  const [todayAttendance, setTodayAttendance] = useState(null);

  const [isMarkingAttendance, setIsMarkingAttendance] = useState(false);

  const [shopStatement, setShopStatement] = useState([]);

  const [showShopStatement, setShowShopStatement] = useState(false);

  const [lastPayment, setLastPayment] = useState(null);

  const [checkInOutcome, setCheckInOutcome] = useState('visited');

  const [checkInNote, setCheckInNote] = useState('');

  const [isCheckingIn, setIsCheckingIn] = useState(false);

  const [todayCheckIns, setTodayCheckIns] = useState([]);

  const [eodSummary, setEodSummary] = useState(null);

  const [isGeneratingEod, setIsGeneratingEod] = useState(false);

  const [myRoute, setMyRoute] = useState([]);

  const [myRouteDist, setMyRouteDist] = useState(0);

  const [isLoadingRoute, setIsLoadingRoute] = useState(false);

  const [showMyRoute, setShowMyRoute] = useState(false);

  const [vanLoad, setVanLoad] = useState([]);

  const [vanDelivered, setVanDelivered] = useState([]);

  const [showVanLoadForm, setShowVanLoadForm] = useState(false);

  const [vanLoadDraft, setVanLoadDraft] = useState({});

  const [isSubmittingVanLoad, setIsSubmittingVanLoad] = useState(false);

  const [vanSearch, setVanSearch] = useState('');

  async function loadPeriodStats() {
      const agentName = profile?.full_name;
      if (!agentName) return;
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      weekStart.setHours(0, 0, 0, 0);
      const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
      const { data } = await supabase.from('transactions')
        .select('bill_amount, amount_received, delivered_at')
        .eq('employee_name', agentName)
        .eq('status', 'delivered')
        .gte('delivered_at', weekStart.toISOString());
      const sum = (txns) => ({
        bills: txns.length,
        sales: txns.reduce((s, t) => s + parseFloat(t.bill_amount || 0), 0),
        collected: txns.reduce((s, t) => s + parseFloat(t.amount_received || 0), 0),
      });
      const todayTxns = (data || []).filter(t => t.delivered_at && new Date(t.delivered_at) >= todayStart);
      setPeriodStats({ today: sum(todayTxns), week: sum(data || []) });
    }

  async function loadMyTarget() {
      const agentName = profile?.full_name;
      if (!agentName) return;
      const month = new Date().toISOString().slice(0, 7);
      const { data: tgt } = await supabase.from('agent_targets')
        .select('sales_target, collection_target')
        .eq('agent_name', agentName)
        .eq('month', month)
        .maybeSingle();
      setMyTarget(tgt || null);
      const firstOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
      const { data: txns } = await supabase.from('transactions')
        .select('bill_amount, amount_received')
        .eq('employee_name', agentName)
        .gte('created_at', firstOfMonth)
        .in('status', ['approved', 'delivered']);
      const sales = (txns || []).reduce((s, t) => s + parseFloat(t.bill_amount || 0), 0);
      const collected = (txns || []).reduce((s, t) => s + parseFloat(t.amount_received || 0), 0);
      setMyMonthSales(sales);
      setMyMonthCollected(collected);
    }

  async function loadTodayAttendance() {
      const agentName = profile?.full_name;
      if (!agentName) return;
      const today = new Date().toISOString().slice(0, 10);
      const { data } = await supabase.from('attendance')
        .select('*').eq('agent_name', agentName).eq('date', today).maybeSingle();
      setTodayAttendance(data || null);
    }

  async function handleMarkPresent() {
      const agentName = profile?.full_name || selectedEmployee;
      if (!agentName) return;
      setIsMarkingAttendance(true);
      const today = new Date().toISOString().slice(0, 10);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new TypeError('offline');
        const res = await fetch('/api/agent/mark-present', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
          body: JSON.stringify({ agent_name: agentName, date: today }),
        });
        const json = await res.json();
        if (!res.ok) return notify('Failed: ' + json.error);
        setTodayAttendance(json.data);
        addToast('✅ Attendance marked — Present today!');
      } catch (err) {
        if (isNetworkError(err)) {
          await enqueueAction({ clientRef: crypto.randomUUID(), type: 'attendance', date: today, label: 'Attendance' });
          setTodayAttendance({ agent_name: agentName, date: today, marked_at: new Date().toISOString(), pendingSync: true });
          addToast('⏳ Saved offline — attendance will sync when back online');
        } else {
          notify('Failed: ' + err.message);
        }
      } finally {
        setIsMarkingAttendance(false);
      }
    }

  async function loadTodayCheckIns() {
      const agentName = profile?.full_name;
      if (!agentName) return;
      const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
      const { data } = await supabase.from('shop_visits')
        .select('id, shop_id, shop_name, visited_at, outcome, note')
        .eq('agent_name', agentName)
        .gte('visited_at', todayStart.toISOString())
        .order('visited_at', { ascending: false });
      if (data) setTodayCheckIns(data);
    }

  const handleCheckIn = () => {
      if (!selectedDeliveryShop) return;
      setIsCheckingIn(true);
      const doInsert = async (lat, lng) => {
        try {
          const checkInPayload = {
            shop_id: selectedDeliveryShop.id,
            shop_name: selectedDeliveryShop.name,
            outcome: checkInOutcome,
            note: checkInNote.trim() || null,
            latitude: lat || null,
            longitude: lng || null,
          };
          if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new TypeError('offline');
          const { data: { session } } = await supabase.auth.getSession();
          const res = await fetch('/api/agent/check-in', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
            body: JSON.stringify({
              agent_name: profile?.full_name || selectedEmployee,
              shop_id: selectedDeliveryShop.id,
              shop_name: selectedDeliveryShop.name,
              outcome: checkInOutcome,
              note: checkInNote.trim() || null,
              latitude: lat || null,
              longitude: lng || null,
            }),
          });
          const json = await res.json();
          if (!res.ok) return notify('Check-in failed: ' + json.error);
          addToast(`📍 Checked in at ${selectedDeliveryShop.name}`);
          setCheckInNote('');
          setCheckInOutcome('visited');
          loadTodayCheckIns();
        } catch (err) {
          if (isNetworkError(err)) {
            await enqueueAction({
              clientRef: crypto.randomUUID(), type: 'check_in', label: `Check-in · ${selectedDeliveryShop.name}`,
              payload: {
                shop_id: selectedDeliveryShop.id, shop_name: selectedDeliveryShop.name, outcome: checkInOutcome,
                note: checkInNote.trim() || null, latitude: lat || null, longitude: lng || null,
              },
            });
            addToast(`⏳ Saved offline — check-in at ${selectedDeliveryShop.name} will sync later`);
            setCheckInNote('');
            setCheckInOutcome('visited');
          } else {
            notify('Check-in failed: ' + err.message);
          }
        } finally {
          setIsCheckingIn(false);
        }
      };
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          pos => doInsert(pos.coords.latitude, pos.coords.longitude),
          () => doInsert(null, null),
          { enableHighAccuracy: true, timeout: 8000 }
        );
      } else {
        doInsert(null, null);
      }
    };

  async function generateEodSummary() {
      const agentName = profile?.full_name;
      if (!agentName) return;
      setIsGeneratingEod(true);
      const today = new Date().toISOString().slice(0, 10);
      const todayStart = new Date(today + 'T00:00:00').toISOString();
      const [{ data: deliveries }, { data: expenses }, { data: checkIns }, { data: attendanceRow }] = await Promise.all([
        supabase.from('transactions')
          .select('bill_number, bill_amount, amount_received, pending_amount, shops(name)')
          .eq('employee_name', agentName)
          .eq('status', 'delivered')
          .gte('delivered_at', todayStart),
        supabase.from('agent_expenses')
          .select('amount, category, status')
          .eq('agent_name', agentName)
          .eq('expense_date', today),
        supabase.from('shop_visits')
          .select('shop_name, outcome')
          .eq('agent_name', agentName)
          .gte('visited_at', todayStart),
        supabase.from('attendance')
          .select('marked_at')
          .eq('agent_name', agentName)
          .eq('date', today)
          .maybeSingle(),
      ]);
      const billCount = (deliveries || []).length;
      const totalBilled = (deliveries || []).reduce((s, t) => s + parseFloat(t.bill_amount || 0), 0);
      const totalCollected = (deliveries || []).reduce((s, t) => s + parseFloat(t.amount_received || 0), 0);
      const totalPending = (deliveries || []).reduce((s, t) => s + parseFloat(t.pending_amount || 0), 0);
      const totalExpenses = (expenses || []).reduce((s, e) => s + parseFloat(e.amount || 0), 0);
      const visitCount = (checkIns || []).length;
      setEodSummary({
        agentName,
        date: today,
        billCount,
        totalBilled,
        totalCollected,
        totalPending,
        totalExpenses,
        visitCount,
        isPresent: !!attendanceRow,
        deliveries: deliveries || [],
        checkIns: checkIns || [],
      });
      setIsGeneratingEod(false);
    }

  const calcDistance = (lat1, lng1, lat2, lng2) => {
      const R = 6371;
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLng = (lng2 - lng1) * Math.PI / 180;
      const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLng/2)**2;
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    };

  async function generateMyRoute() {
      const agentName = profile?.full_name;
      if (!agentName) return;
      if (!navigator.geolocation) {
        notify('GPS is not supported on this device/browser.');
        return;
      }
      setIsLoadingRoute(true);
      setShowMyRoute(true);
      navigator.geolocation.getCurrentPosition(async (pos) => {
        let startLat = pos.coords.latitude;
        let startLng = pos.coords.longitude;
        const todayDow = new Date().getDay();
        const today = new Date().toISOString().slice(0, 10);

        const [{ data: beatData }, { data: pendingTx }] = await Promise.all([
          supabase.from('beat_plans').select('shops(id, name, phone_number, latitude, longitude)').eq('employee_name', agentName).eq('day_of_week', todayDow),
          supabase.from('transactions').select('shop_id, bill_number').eq('employee_name', agentName).eq('status', 'approved'),
        ]);

        const pendingShopIds = new Set((pendingTx || []).map(t => t.shop_id));
        const pendingByShop = {};
        (pendingTx || []).forEach(t => { if (!pendingByShop[t.shop_id]) pendingByShop[t.shop_id] = []; pendingByShop[t.shop_id].push(t.bill_number); });

        let shops = (beatData || []).map(b => b.shops).filter(s => s && s.latitude && s.longitude);
        if (shops.length === 0 && pendingShopIds.size > 0) {
          const { data: shopData } = await supabase.from('shops').select('id, name, phone_number, latitude, longitude').in('id', [...pendingShopIds]).not('latitude', 'is', null);
          shops = shopData || [];
        } else {
          const beatIds = new Set(shops.map(s => s.id));
          const extraIds = [...pendingShopIds].filter(id => !beatIds.has(id));
          if (extraIds.length > 0) {
            const { data: extra } = await supabase.from('shops').select('id, name, phone_number, latitude, longitude').in('id', extraIds).not('latitude', 'is', null);
            shops = [...shops, ...(extra || [])];
          }
        }
        shops = shops.map(s => ({ ...s, pendingBills: pendingByShop[s.id] || [] }));

        let remaining = [...shops], route = [], curLat = startLat, curLng = startLng, totalDist = 0;
        while (remaining.length > 0) {
          let bestIdx = 0, bestDist = Infinity;
          remaining.forEach((s, i) => {
            let d = calcDistance(curLat, curLng, parseFloat(s.latitude), parseFloat(s.longitude));
            if (s.pendingBills.length > 0) d *= 0.8;
            if (d < bestDist) { bestDist = d; bestIdx = i; }
          });
          const s = remaining[bestIdx];
          const realDist = calcDistance(curLat, curLng, parseFloat(s.latitude), parseFloat(s.longitude));
          totalDist += realDist;
          route.push({ ...s, distFromPrev: realDist.toFixed(1) });
          curLat = parseFloat(s.latitude); curLng = parseFloat(s.longitude);
          remaining.splice(bestIdx, 1);
        }
        setMyRoute(route);
        setMyRouteDist(totalDist.toFixed(1));
        setIsLoadingRoute(false);
      }, () => {
        setIsLoadingRoute(false);
        notify('Could not get your location. Please allow GPS access.');
      });
    }

  async function loadVanBalance() {
      const agentName = profile?.full_name;
      if (!agentName) return;
      const today = new Date().toISOString().slice(0, 10);
      const todayStart = today + 'T00:00:00';
      const [{ data: loads }, { data: deliveredTx }] = await Promise.all([
        supabase.from('van_loads').select('product_id, product_name, quantity_loaded').eq('agent_name', agentName).eq('load_date', today),
        supabase.from('transactions').select('id').eq('employee_name', agentName).eq('status', 'delivered').gte('delivered_at', todayStart),
      ]);
      setVanLoad(loads || []);
      if (deliveredTx && deliveredTx.length > 0) {
        const { data: items } = await supabase.from('transaction_items').select('product_id, quantity').in('transaction_id', deliveredTx.map(t => t.id));
        setVanDelivered(items || []);
      } else {
        setVanDelivered([]);
      }
    }

  async function handleSubmitVanLoad() {
      const agentName = profile?.full_name || selectedEmployee;
      if (!agentName) return;
      const today = new Date().toISOString().slice(0, 10);
      const rows = Object.entries(vanLoadDraft)
        .filter(([, qty]) => parseInt(qty) > 0)
        .map(([productId, qty]) => {
          const prod = productCatalog.find(p => p.id === productId);
          return { agent_name: agentName, load_date: today, product_id: productId, product_name: prod?.name || productId, quantity_loaded: parseInt(qty) };
        });
      if (rows.length === 0) return notify('Enter a quantity for at least one product.');
      setIsSubmittingVanLoad(true);
      const { error } = await supabase.from('van_loads').upsert(rows, { onConflict: 'agent_name,load_date,product_id' });
      setIsSubmittingVanLoad(false);
      if (error) return notify('Failed: ' + error.message);
      setShowVanLoadForm(false);
      setVanLoadDraft({});
      loadVanBalance();
      addToast('✅ Van stock saved!');
    }

  async function loadMyReturnData() {
      const agentName = profile?.full_name;
      if (!agentName) return;
      const [{ data: rets }, { data: bills }] = await Promise.all([
        supabase.from('returns')
          .select('id, return_type, reason, total_credit, created_at, transaction_id, transactions(bill_number, shops(name)), return_items(product_name, quantity, unit_price)')
          .eq('agent_name', agentName)
          .order('created_at', { ascending: false }),
        supabase.from('transactions')
          .select('id, bill_number, bill_amount, shop_id, created_at, shops(name)')
          .eq('employee_name', agentName)
          .eq('status', 'delivered')
          .order('created_at', { ascending: false })
          .limit(30),
      ]);
      if (rets) setMyReturns(rets);
      if (bills) {
        const returnedIds = new Set((rets || []).map(r => r.transaction_id).filter(Boolean));
        setMyDeliveredBills(bills.filter(b => !returnedIds.has(b.id)));
      }
    }

  async function loadMyOpenBills() {
      const agentName = profile?.full_name || selectedEmployee;
      if (!agentName) return;
      const { data, error } = await supabase
        .from('transactions')
        .select('id, shop_id, bill_number, bill_amount, amount_received, pending_amount, status, created_at')
        .eq('employee_name', agentName)
        .or('status.eq.approved,and(status.eq.delivered,pending_amount.gt.0)')
        .order('created_at', { ascending: true });
      if (data) {
        setCachedOpenBills(data);
      }
    }

  async function loadTodaysBeat() {
      const dayOfWeek = new Date().getDay();
      const agentName = profile?.full_name || selectedEmployee;
      if (!agentName) return;
      const { data } = await supabase
        .from('beat_plans')
        .select('id, shops(id, name, address, phone_number, latitude, longitude)')
        .eq('day_of_week', dayOfWeek)
        .eq('employee_name', agentName);
      if (data) setTodaysBeat(data.map(b => b.shops).filter(Boolean));
    }

  const handleDeliveryShopSelect = async (shop) => {
      setSelectedDeliveryShop(shop);
      setShopSearchText(shop.name);
      setShopSearchResults([]);
      setMatchedOrder(null);
      setAmountReceived('');
      setPendingBills([]);
      setDeliveredBills([]);
      setReturnFormBill(null);
      setReturnItems([]);
      setShopStatement([]);
      setShowShopStatement(false);
      setLastPayment(null);
      setIsLoadingBills(true);
      setIsOfflineBillsView(false);

      try {
        const [pendingRes, deliveredRes, stmtRes] = await Promise.all([
          supabase
            .from('transactions')
            .select('id, bill_number, bill_amount, amount_received, pending_amount, status')
            .eq('shop_id', shop.id)
            .or('status.eq.approved,and(status.eq.delivered,pending_amount.gt.0)')
            .order('created_at', { ascending: true }),
          supabase
            .from('transactions')
            .select('id, bill_number, bill_amount, created_at')
            .eq('shop_id', shop.id)
            .eq('status', 'delivered')
            .order('created_at', { ascending: false })
            .limit(10),
          supabase
            .from('transactions')
            .select('id, bill_number, bill_amount, amount_received, pending_amount, status, created_at')
            .eq('shop_id', shop.id)
            .order('created_at', { ascending: false })
            .limit(50),
        ]);

        if (pendingRes.error) throw pendingRes.error;
        setPendingBills(pendingRes.data || []);
        if (!stmtRes.error && stmtRes.data) setShopStatement(stmtRes.data);

        const deliveredData = deliveredRes.error ? [] : (deliveredRes.data || []);
        if (deliveredData.length > 0) {
          const txIds = deliveredData.map(b => b.id);
          const { data: existingReturns } = await supabase
            .from('returns')
            .select('transaction_id')
            .in('transaction_id', txIds);
          const returnedSet = new Set((existingReturns || []).map(r => r.transaction_id));
          setDeliveredBills(deliveredData.filter(b => !returnedSet.has(b.id)));
        } else {
          setDeliveredBills([]);
        }
      } catch (err) {
        // Network-shaped failure (or any failure fetching the live pending-bills list) —
        // fall back to the prefetched, cached "my open bills" list filtered to this shop.
        const cachedBills = await getCachedOpenBills();
        setPendingBills(cachedBills.filter(b => b.shop_id === shop.id));
        setIsOfflineBillsView(true);
        setDeliveredBills([]);
      } finally {
        setIsLoadingBills(false);
      }
    };

  const handleOpenReturnForm = async (bill) => {
      if (returnFormBill?.id === bill.id) { setReturnFormBill(null); setReturnItems([]); return; }
      const { data: items, error } = await supabase
        .from('transaction_items')
        .select('id, quantity, product_id, total_price, products(id, name, unit_price)')
        .eq('transaction_id', bill.id);
      if (error || !items) return notify('Could not load bill items.');
      // Credit must reflect what this shop was actually charged on the bill, not today's live MRP
      // (they can differ once a shop has a negotiated price, or if the MRP changed since the sale).
      setReturnItems(items.map(item => ({ ...item, returnQty: 0, soldPrice: item.quantity > 0 ? item.total_price / item.quantity : 0 })));
      setReturnType('return');
      setReturnReason('');
      setReturnFormBill(bill);
    };

  const handleSubmitReturn = async () => {
      const toReturn = returnItems.filter(item => item.returnQty > 0);
      if (toReturn.length === 0) return notify('Enter a return quantity for at least one item.');
      setIsSubmittingReturn(true);
      try {
        const totalCredit = toReturn.reduce(
          (sum, item) => sum + parseFloat(item.soldPrice || 0) * item.returnQty, 0
        );
        const { data: ret, error: retErr } = await supabase
          .from('returns')
          .insert([{
            transaction_id: returnFormBill.id,
            shop_id: selectedDeliveryShop?.id || returnFormBill?.shop_id,
            agent_name: selectedEmployee || profile?.full_name || '',
            return_type: returnType,
            reason: returnReason.trim() || null,
            total_credit: totalCredit
          }])
          .select().single();
        if (retErr) throw retErr;
        const { error: riErr } = await supabase.from('return_items').insert(
          toReturn.map(item => ({
            return_id: ret.id,
            product_id: item.product_id,
            product_name: item.products?.name || '',
            quantity: item.returnQty,
            unit_price: parseFloat(item.soldPrice || 0)
          }))
        );
        if (riErr) throw riErr;
        // Broadcast to dashboard in real-time
        try {
          const notifyChannel = supabase.channel('easytrack-live');
          notifyChannel.subscribe((status) => {
            if (status === 'SUBSCRIBED') {
              notifyChannel.send({
                type: 'broadcast',
                event: 'return_recorded',
                payload: {
                  return_type: returnType,
                  agent_name: selectedEmployee || profile?.full_name || '',
                  total_credit: totalCredit,
                  reason: returnReason.trim() || null,
                }
              }).then(() => setTimeout(() => supabase.removeChannel(notifyChannel), 2000));
            }
          });
        } catch (_) {}
        // Restore stock only for returns (not damage — goods are unusable)
        if (returnType === 'return') {
          for (const item of toReturn) {
            const { data: prod } = await supabase.from('products').select('inventory_stock').eq('id', item.product_id).single();
            await supabase.from('products').update({
              inventory_stock: (prod?.inventory_stock || 0) + item.returnQty
            }).eq('id', item.product_id);
          }
        }
        addToast(`✅ ${returnType === 'return' ? 'Return' : 'Damage'} recorded — Credit: ₹${totalCredit.toLocaleString('en-IN')}`);
        setDeliveredBills(prev => prev.filter(b => b.id !== returnFormBill.id));
        setMyDeliveredBills(prev => prev.filter(b => b.id !== returnFormBill.id));
        setReturnFormBill(null);
        setReturnItems([]);
        loadMyReturnData();
      } catch (err) {
        notify('Failed: ' + err.message);
      } finally {
        setIsSubmittingReturn(false);
      }
    };

  const handleConfirmDelivery = async (e) => {
      e.preventDefault();
      if (!matchedOrder) return;
      const newCashInput = parseFloat(amountReceived) || 0;
      if (newCashInput <= 0) return notify('Please enter a valid amount.');
      if (newCashInput > parseFloat(matchedOrder.pending_amount)) return notify(`Max: ₹${matchedOrder.pending_amount}`);

      setIsProcessingDelivery(true);
      const clientRef = crypto.randomUUID();
      try {
        if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new Error('offline');

        const updatedAmountReceived = parseFloat(matchedOrder.amount_received || 0) + newCashInput;
        const finalRemainingPending = parseFloat(matchedOrder.bill_amount) - updatedAmountReceived;
        const { error } = await supabase.from('transactions').update({
          status: 'delivered', amount_received: updatedAmountReceived,
          pending_amount: finalRemainingPending, payment_mode: paymentMode,
          delivered_at: new Date().toISOString()
        }).eq('id', matchedOrder.id).select();

        if (error) throw error;
        await supabase.from('bill_payments').insert({ transaction_id: matchedOrder.id, amount: newCashInput, payment_mode: paymentMode, client_ref: clientRef });

        addToast(`✅ Collected ₹${newCashInput.toLocaleString('en-IN')} — Remaining: ₹${finalRemainingPending.toLocaleString('en-IN')}`);
        setLastPayment({
          billNumber: matchedOrder.bill_number,
          collected: newCashInput,
          remaining: finalRemainingPending,
          total: parseFloat(matchedOrder.bill_amount),
          shopPhone: selectedDeliveryShop?.phone_number,
        });
      } catch (err) {
        if (!isNetworkError(err)) {
          notify('Failed: ' + err.message);
          setIsProcessingDelivery(false);
          return;
        }
        // Network-shaped failure — queue instead of losing the confirmation. Replay recomputes
        // amount_received from the live row at sync time (see lib/syncEngine.js), so this only
        // ever stores the incremental cash amount, never a total.
        await enqueueDeliveryAction({
          clientRef,
          type: 'confirm_delivery',
          transactionId: matchedOrder.id,
          billNumber: matchedOrder.bill_number,
          shopName: selectedDeliveryShop?.name,
          shopId: selectedDeliveryShop?.id,
          cashAmount: newCashInput,
          paymentMode,
          collectedAt: new Date().toISOString(),
          status: 'pending',
          attempts: 0,
          lastError: null,
        });
        addToast('⏳ Saved offline — will sync when back online');
        setLastPayment({
          billNumber: matchedOrder.bill_number,
          collected: newCashInput,
          remaining: Math.max(0, parseFloat(matchedOrder.pending_amount) - newCashInput),
          total: parseFloat(matchedOrder.bill_amount),
          shopPhone: selectedDeliveryShop?.phone_number,
        });
      }
      setMatchedOrder(null); setAmountReceived('');
      loadVanBalance();
      if (selectedDeliveryShop) handleDeliveryShopSelect(selectedDeliveryShop);
      setIsProcessingDelivery(false);
    };

  return {
    amountReceived,
    checkInNote,
    checkInOutcome,
    deliveredBills,
    eodSummary,
    generateEodSummary,
    generateMyRoute,
    handleCheckIn,
    handleConfirmDelivery,
    handleDeliveryShopSelect,
    handleMarkPresent,
    handleOpenReturnForm,
    handleSubmitReturn,
    handleSubmitVanLoad,
    isCheckingIn,
    isGeneratingEod,
    isLoadingBills,
    isLoadingRoute,
    isMarkingAttendance,
    isOfflineBillsView,
    isProcessingDelivery,
    isSubmittingReturn,
    isSubmittingVanLoad,
    lastPayment,
    loadMyOpenBills,
    loadMyReturnData,
    loadMyTarget,
    loadPeriodStats,
    loadTodayAttendance,
    loadTodayCheckIns,
    loadTodaysBeat,
    loadVanBalance,
    matchedOrder,
    myDeliveredBills,
    myMonthCollected,
    myMonthSales,
    myReturns,
    myRoute,
    myRouteDist,
    myTarget,
    outboxItems,
    paymentMode,
    pendingBills,
    periodStats,
    periodView,
    returnFormBill,
    returnItems,
    returnReason,
    returnType,
    selectedDeliveryShop,
    setAmountReceived,
    setCheckInNote,
    setCheckInOutcome,
    setEodSummary,
    setLastPayment,
    setMatchedOrder,
    setOutboxItems,
    setPaymentMode,
    setPendingBills,
    setPeriodView,
    setReturnFormBill,
    setReturnItems,
    setReturnReason,
    setReturnType,
    setSelectedDeliveryShop,
    setShopStatement,
    setShowMyRoute,
    setShowShopStatement,
    setShowSignatureModal,
    setShowTransferModal,
    setShowVanLoadForm,
    setTodayCheckIns,
    setVanLoadDraft,
    setVanSearch,
    shopStatement,
    showMyRoute,
    showShopStatement,
    showSignatureModal,
    showTransferModal,
    showVanLoadForm,
    todayAttendance,
    todayCheckIns,
    todaysBeat,
    vanDelivered,
    vanLoad,
    vanLoadDraft,
    vanSearch,
  };
}
