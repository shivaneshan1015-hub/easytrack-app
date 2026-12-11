import { useState, useEffect, useRef } from 'react';
import { useAuth, withAuth } from '../hooks/useAuth';
import * as XLSX from 'xlsx';
import Logo from '../components/Logo';
import OfflineSyncWidget from '../components/ui/OfflineSyncWidget';
import StickyKpiBar from '../components/ui/StickyKpiBar';
import OwnerAiAssistantWidget from '../components/ui/OwnerAiAssistantWidget';
import { useLanguage } from '../lib/i18n';
import { confirmDialog, notify } from '../lib/dialogs';
import PendingTab from '../components/dashboard/tabs/PendingTab';
import HistoryTab from '../components/dashboard/tabs/HistoryTab';
import FinanceTab from '../components/dashboard/tabs/FinanceTab';
import ShopsTab from '../components/dashboard/tabs/ShopsTab';
import RoutesTab from '../components/dashboard/tabs/RoutesTab';
import SettingsTab from '../components/dashboard/tabs/SettingsTab';
import MobileDrawerBackdrop from '../components/dashboard/overlays/MobileDrawerBackdrop';
import AgentProfileModal from '../components/dashboard/overlays/AgentProfileModal';
import EmailInvoiceModal from '../components/dashboard/overlays/EmailInvoiceModal';
import RestockModal from '../components/dashboard/overlays/RestockModal';
import TargetModal from '../components/dashboard/overlays/TargetModal';
import OrderReviewDrawer from '../components/dashboard/overlays/OrderReviewDrawer';
import PrintInvoiceModal from '../components/dashboard/overlays/PrintInvoiceModal';
import BillLedgerDrawer from '../components/dashboard/overlays/BillLedgerDrawer';

function OwnerDashboard() {
  const { supabase, profile, signOut } = useAuth();
  const { t } = useLanguage();
  const isOwner = profile?.role === 'owner';
  const can = (perm) => isOwner || (profile?.permissions || []).includes(perm);
  const TAB_PERMISSION = { pending: 'today', history: 'dispatch', finance: 'finance', shops: 'shops', routes: 'routes', settings: 'settings' };
  const PERMISSION_OPTIONS = [
    { key: 'today', label: '🏠 Today' },
    { key: 'dispatch', label: '📜 Dispatch' },
    { key: 'finance', label: '📈 Financial Insights' },
    { key: 'shops', label: '🏪 Shops' },
    { key: 'shops_pricing', label: '💰 Shop Pricing' },
    { key: 'routes', label: '🗺️ Routes' },
    { key: 'settings', label: '⚙️ Settings' },
  ];
  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window === 'undefined') return 'pending';
    return sessionStorage.getItem('et_dashboard_active_tab') || 'pending';
  });

  const [pendingOrders, setPendingOrders] = useState([]);
  const [historyOrders, setHistoryOrders] = useState([]);
  const [registeredShops, setRegisteredShops] = useState([]);
  const [productsCatalog, setProductsCatalog] = useState([]);
  const [allActiveProducts, setAllActiveProducts] = useState([]);
  const [activeAgents, setActiveAgents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [newAgentName, setNewAgentName] = useState('');
  const [newAgentEmail, setNewAgentEmail] = useState('');
  const [isAddingAgent, setIsAddingAgent] = useState(false);
  const [inviteMessage, setInviteMessage] = useState('');
  const [agentsList, setAgentsList] = useState([]);
  const [isDeletingAgent, setIsDeletingAgent] = useState(null);
  const [newDispatcherName, setNewDispatcherName] = useState('');
  const [newDispatcherEmail, setNewDispatcherEmail] = useState('');
  const [isAddingDispatcher, setIsAddingDispatcher] = useState(false);
  const [dispatcherInviteMessage, setDispatcherInviteMessage] = useState('');
  const [dispatchersList, setDispatchersList] = useState([]);
  const [isDeletingDispatcher, setIsDeletingDispatcher] = useState(null);
  const [newDispatcherPermissions, setNewDispatcherPermissions] = useState([]);
  const [editingPermissionsFor, setEditingPermissionsFor] = useState(null);
  const [editPermissionsDraft, setEditPermissionsDraft] = useState([]);
  const [isSavingPermissions, setIsSavingPermissions] = useState(false);
  const [pendingLeaveRequests, setPendingLeaveRequests] = useState([]);
  const [allLeaveRequests, setAllLeaveRequests] = useState([]);
  const [leaveAgentFilter, setLeaveAgentFilter] = useState('all');
  const [leaveStatusFilter, setLeaveStatusFilter] = useState('all');
  const [expandedLeaveGroups, setExpandedLeaveGroups] = useState({});
  const [selectedAgentProfile, setSelectedAgentProfile] = useState(null);
  const [agentProfileData, setAgentProfileData] = useState(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);

  // Route planner states
  const [routeAgent, setRouteAgent] = useState('');
  const [routeStartMode, setRouteStartMode] = useState('gps');
  const [routeStartCoords, setRouteStartCoords] = useState(null);
  const [customStartLat, setCustomStartLat] = useState('');
  const [customStartLng, setCustomStartLng] = useState('');
  const [isCapturingRouteGps, setIsCapturingRouteGps] = useState(false);
  const [isGeneratingRoute, setIsGeneratingRoute] = useState(false);
  const [optimizedRoute, setOptimizedRoute] = useState([]);
  const [routeTotalDistance, setRouteTotalDistance] = useState(0);

  const [shopsList, setShopsList] = useState([]);
  const [newShopName, setNewShopName] = useState('');
  const [newShopPhone, setNewShopPhone] = useState('');
  const [newShopAddress, setNewShopAddress] = useState('');
  const [isAddingShop, setIsAddingShop] = useState(false);
  const [capturingGpsFor, setCapturingGpsFor] = useState(null);
  const [deliveryForm, setDeliveryForm] = useState(null);
  const [logPaymentForm, setLogPaymentForm] = useState(null);

  const [selectedBillLedger, setSelectedBillLedger] = useState(null);
  const [billPaymentHistory, setBillPaymentHistory] = useState([]);

  const [selectedPrintInvoice, setSelectedPrintInvoice] = useState(null);
  const [isReadyToPrint, setIsReadyToPrint] = useState(false);

  const [financials, setFinancials] = useState({
    totalSales: 0, totalCollected: 0, totalOutstanding: 0,
    cashCollected: 0, upiCollected: 0, chequeCollected: 0,
    agentRankings: {}, defaulterList: [], dailyTrend: [],
    shopPendingBills: [], topShops: [],
    aging07: 0, aging815: 0, aging1630: 0, aging30plus: 0
  });
  const [dateRange, setDateRange] = useState('month');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [chartType, setChartType] = useState('bar');
  const [returnsList, setReturnsList] = useState([]);
  const [allExpenses, setAllExpenses] = useState([]);
  const [expenseAgentFilter, setExpenseAgentFilter] = useState('all');
  const [expenseStatusFilter, setExpenseStatusFilter] = useState('all');
  const [shopVisits, setShopVisits] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [attendanceLeaves, setAttendanceLeaves] = useState([]);
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedShopFilter, setSelectedShopFilter] = useState('all');
  const [shopDirSearch, setShopDirSearch] = useState('');
  const [shopsViewMode, setShopsViewMode] = useState('list');
  const [pricingShopId, setPricingShopId] = useState('');
  const [shopPricingRows, setShopPricingRows] = useState([]);
  const [savingShopPriceFor, setSavingShopPriceFor] = useState(null);
  const [settingsSubTab, setSettingsSubTab] = useState('team');
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [ledgerStatusFilter, setLedgerStatusFilter] = useState('all');
  const [ledgerAgentFilter, setLedgerAgentFilter] = useState('all');
  const [beatPlan, setBeatPlan] = useState([]);
  const [beatNewDay, setBeatNewDay] = useState('1');
  const [beatNewShop, setBeatNewShop] = useState('');
  const [beatNewAgent, setBeatNewAgent] = useState('');
  const [isAddingBeat, setIsAddingBeat] = useState(false);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedAgentForOrder, setSelectedAgentForOrder] = useState('');
  const [orderItems, setOrderItems] = useState([]);
  const [isUpdating, setIsUpdating] = useState(false);

  // Invoice Settings States
  const [invoiceSettings, setInvoiceSettings] = useState({
    company_name: 'EasyTrack Distributors',
    address: 'Madurai, Tamil Nadu, India',
    phone: '',
    gst_number: '',
    upi_id: '',
    logo_url: '',
    template_mode: 'custom'
  });
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState('');
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isUploadingLetterhead, setIsUploadingLetterhead] = useState(false);
  const [letterheadUrl, setLetterheadUrl] = useState('');
  const [toasts, setToasts] = useState([]);
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [emailModal, setEmailModal] = useState(null);
  const [emailRecipient, setEmailRecipient] = useState('');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [smtpTestEmail, setSmtpTestEmail] = useState('');
  const [isSendingTestEmail, setIsSendingTestEmail] = useState(false);
  const [smtpTestResult, setSmtpTestResult] = useState('');
  const [restockModal, setRestockModal] = useState(null);
  const [restockQty, setRestockQty] = useState('');
  const [briefing, setBriefing] = useState(null);
  const [agentTargets, setAgentTargets] = useState([]);
  const [targetModal, setTargetModal] = useState(null);
  const [agentPerf, setAgentPerf] = useState({ today: {}, week: {} });
  const [agentPerfView, setAgentPerfView] = useState('today');
  const [agentPerfMonth, setAgentPerfMonth] = useState({});
  const [creditAlerts, setCreditAlerts] = useState([]);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const handleNavClick = (tab) => {
    if (!can(TAB_PERMISSION[tab] || tab)) return;
    setActiveTab(tab);
    if (isMobile) setSidebarOpen(false);
  };

  const overdueRef = useRef(null);

  const addToast = (message) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 5000);
  };

  const waLink = (phone, message) => {
    if (!phone) return null;
    let n = phone.replace(/[\s\-\(\)\+]/g, '');
    if (n.length === 10) n = '91' + n;
    return `https://wa.me/${n}?text=${encodeURIComponent(message)}`;
  };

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

  async function loadHistoryLedger() {
    setIsLoading(true);
    const { data } = await supabase.from('transactions')
      .select(`id, bill_number, employee_name, bill_amount, amount_received, pending_amount, status, payment_mode, delivered_at, shops ( id, name, phone_number )`)
      .in('status', ['approved', 'delivered']).order('created_at', { ascending: false });
    if (data) setHistoryOrders(data);
    setIsLoading(false);
  }

  async function calculateFinancialMetrics(range) {
    setIsLoading(true);
    const activeRange = range || dateRange;

    // Build date filter
    let fromDate = null;
    const now = new Date();
    if (activeRange === 'today') {
      fromDate = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
    } else if (activeRange === 'week') {
      const d = new Date(now); d.setDate(d.getDate() - 7);
      fromDate = d.toISOString();
    } else if (activeRange === 'month') {
      const d = new Date(now); d.setDate(d.getDate() - 30);
      fromDate = d.toISOString();
    } else if (activeRange === 'custom' && customFrom) {
      fromDate = new Date(customFrom).toISOString();
    }

    let query = supabase.from('transactions')
      .select('id, bill_number, bill_amount, amount_received, pending_amount, payment_mode, employee_name, created_at, shops(id, name)')
      .in('status', ['approved', 'delivered']);
    if (fromDate) query = query.gte('created_at', fromDate);
    if (activeRange === 'custom' && customTo) query = query.lte('created_at', new Date(customTo + 'T23:59:59').toISOString());

    const { data } = await query;
    if (data) {
      let salesSum = 0, collectedSum = 0, creditSum = 0, cashSum = 0, upiSum = 0, chequeSum = 0;
      let agents = {}, shopsDebt = {}, shopSales = {}, dailyMap = {}, shopPendingBills = [];
      const today = new Date();

      data.forEach(tx => {
        const amtValue = parseFloat(tx.bill_amount || 0);
        const recValue = parseFloat(tx.amount_received || 0);
        const pendValue = parseFloat(tx.pending_amount || 0);
        salesSum += amtValue; collectedSum += recValue; creditSum += pendValue;

        const mode = (tx.payment_mode || 'Cash').toLowerCase();
        if (mode.includes('cash')) cashSum += recValue;
        else if (mode.includes('upi') || mode.includes('gpay') || mode.includes('phonepe')) upiSum += recValue;
        else if (mode.includes('cheque')) chequeSum += recValue;

        // Agent stats
        if (tx.employee_name) {
          if (!agents[tx.employee_name]) agents[tx.employee_name] = { sales: 0, collected: 0, count: 0 };
          agents[tx.employee_name].sales += amtValue;
          agents[tx.employee_name].collected += recValue;
          agents[tx.employee_name].count += 1;
        }

        // Shop sales for top shops
        const shopName = tx.shops?.name || 'Unknown';
        if (!shopSales[shopName]) shopSales[shopName] = 0;
        shopSales[shopName] += amtValue;

        // Daily trend
        const dayKey = new Date(tx.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
        if (!dailyMap[dayKey]) dailyMap[dayKey] = { label: dayKey, sales: 0, date: new Date(tx.created_at) };
        dailyMap[dayKey].sales += amtValue;

        // Shop pending bills
        if (pendValue > 0) {
          shopPendingBills.push({
            billNumber: tx.bill_number,
            shopName: shopName,
            date: new Date(tx.created_at).toLocaleDateString('en-IN'),
            total: amtValue,
            pending: pendValue,
            createdAt: new Date(tx.created_at)
          });
        }
      });

      // Credit aging
      let aging07 = 0, aging815 = 0, aging1630 = 0, aging30plus = 0;
      shopPendingBills.forEach(bill => {
        const days = Math.floor((today - bill.createdAt) / (1000 * 60 * 60 * 24));
        if (days <= 7) aging07 += bill.pending;
        else if (days <= 15) aging815 += bill.pending;
        else if (days <= 30) aging1630 += bill.pending;
        else aging30plus += bill.pending;
      });

      // Top shops
      const topShops = Object.entries(shopSales)
        .map(([name, sales]) => ({ name, sales }))
        .sort((a, b) => b.sales - a.sales).slice(0, 8);

      // Daily trend sorted
      const dailyTrend = Object.values(dailyMap)
        .sort((a, b) => a.date - b.date);

      const sortedDefaulters = Object.entries(shopsDebt)
        .map(([name, balance]) => ({ name, balance }))
        .sort((a, b) => b.balance - a.balance).slice(0, 5);

      setFinancials({
        totalSales: salesSum, totalCollected: collectedSum, totalOutstanding: creditSum,
        cashCollected: cashSum, upiCollected: upiSum, chequeCollected: chequeSum,
        agentRankings: agents, defaulterList: sortedDefaulters,
        dailyTrend, shopPendingBills, topShops,
        aging07, aging815, aging1630, aging30plus
      });
    }
    setIsLoading(false);
  }

  async function loadRouteMapLocations() {
    setIsLoading(true);
    const { data } = await supabase.from('shops').select('id, name, phone_number, address, latitude, longitude').order('name', { ascending: true });
    if (data) setRegisteredShops(data);
    setIsLoading(false);
  }

  async function loadMasterProducts() {
    setIsLoading(true);
    const { data } = await supabase.from('products').select('id, name, unit_price, inventory_stock, is_active, low_stock_threshold').order('name', { ascending: true });
    if (data) setProductsCatalog(data);
    setIsLoading(false);
  }

  async function loadShopPrices(shopId) {
    setPricingShopId(shopId);
    if (!shopId) { setShopPricingRows([]); return; }
    
    // Fetch active master products directly to avoid stale/empty local state
    const { data: latestProds } = await supabase
      .from('products')
      .select('id, name, unit_price, is_active')
      .eq('is_active', true)
      .order('name', { ascending: true });

    const activeList = (latestProds && latestProds.length > 0)
      ? latestProds
      : productsCatalog.filter(p => p.is_active);

    const { data: overrides } = await supabase.from('shop_product_prices').select('id, product_id, price').eq('shop_id', shopId);
    const overrideMap = (overrides || []).reduce((m, o) => { m[o.product_id] = o; return m; }, {});
    const rows = activeList.map(p => ({
      productId: p.id,
      name: p.name,
      mrp: p.unit_price,
      overrideId: overrideMap[p.id]?.id || null,
      price: overrideMap[p.id] ? parseFloat(overrideMap[p.id].price) : p.unit_price,
    }));
    setShopPricingRows(rows);
  }

  async function saveShopPrice(row) {
    if (!pricingShopId) return;
    const price = parseFloat(row.price);
    if (!(price > 0)) return notify('Enter a price greater than 0.');
    setSavingShopPriceFor(row.productId);
    const { error } = await supabase.from('shop_product_prices')
      .upsert([{ shop_id: pricingShopId, product_id: row.productId, price }], { onConflict: 'shop_id,product_id' });
    setSavingShopPriceFor(null);
    if (error) return notify('Save failed: ' + error.message);
    addToast(`✅ Price saved for ${row.name}`);
    loadShopPrices(pricingShopId);
  }

  async function resetShopPriceToMrp(row) {
    if (!pricingShopId || !row.overrideId) return;
    if (!(await confirmDialog(`Reset "${row.name}" back to MRP for this shop?`, { danger: true }))) return;
    setSavingShopPriceFor(row.productId);
    const { error } = await supabase.from('shop_product_prices').delete().eq('id', row.overrideId);
    setSavingShopPriceFor(null);
    if (error) return notify('Reset failed: ' + error.message);
    addToast(`✅ Reset to MRP`);
    loadShopPrices(pricingShopId);
  }

  useEffect(() => {
    const stockChannel = supabase
      .channel('product-stock-watch')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'products' }, (payload) => {
        const p = payload.new;
        const threshold = p.low_stock_threshold || 10;
        if (p.is_active && threshold > 0 && p.inventory_stock <= threshold) {
          addToast(`⚠️ Low stock: ${p.name} — only ${p.inventory_stock} unit${p.inventory_stock === 1 ? '' : 's'} left`);
        }
      })
      .subscribe();

    // Return/damage notifications — poll every 10 s
    // lastSeenTimestamp is seeded from server to avoid client/server clock skew
    let lastSeenTimestamp = null;

    const notifyReturn = (r) => {
      const icon = r.return_type === 'return' ? '↩' : '⚠️';
      const label = r.return_type === 'return' ? 'Return' : 'Damage';
      addToast(`${icon} ${label} recorded by ${r.agent_name} — ₹${parseFloat(r.total_credit || 0).toLocaleString('en-IN')}${r.reason ? ` · ${r.reason}` : ''}`);
      loadReturns();
    };

    const pollReturns = async () => {
      if (lastSeenTimestamp === null) return;
      const { data } = await supabase
        .from('returns')
        .select('id, return_type, reason, total_credit, agent_name, created_at')
        .gt('created_at', lastSeenTimestamp)
        .order('created_at', { ascending: true });
      if (!data || data.length === 0) return;
      data.forEach(r => notifyReturn(r));
      lastSeenTimestamp = data[data.length - 1].created_at;
    };

    // Seed lastSeenTimestamp from server clock (latest return's created_at)
    supabase.from('returns').select('created_at').order('created_at', { ascending: false }).limit(1)
      .then(({ data }) => {
        lastSeenTimestamp = data?.[0]?.created_at || new Date(0).toISOString();
      });

    const pollTimer = setInterval(pollReturns, 10000);

    return () => {
      clearInterval(pollTimer);
      supabase.removeChannel(stockChannel);
    };
  }, []);

  async function loadActiveAgentsList() {
    const { data } = await supabase.from('employees').select('id, name').order('name', { ascending: true });
    if (data) setActiveAgents(data);
  }


  async function loadAgentsList(role = 'agent') {
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, email, role, permissions, created_at")
      .eq("role", role)
      .order("full_name", { ascending: true });
    if (!data) return;
    if (role !== 'agent') { setDispatchersList(data); return; }
    // Get bill counts for each agent
    const agentsWithCounts = await Promise.all(data.map(async (agent) => {
      const { count } = await supabase
        .from("transactions")
        .select("id", { count: "exact" })
        .eq("employee_name", agent.full_name);
      return { ...agent, billCount: count || 0 };
    }));
    setAgentsList(agentsWithCounts);
  }

  async function loadAgentPerformance() {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);
    const { data } = await supabase
      .from('transactions')
      .select('employee_name, bill_amount, amount_received, delivered_at')
      .eq('status', 'delivered')
      .gte('delivered_at', monthStart.toISOString());
    const week = {}, today = {}, month = {};
    (data || []).forEach(t => {
      const n = t.employee_name; if (!n) return;
      if (!month[n]) month[n] = { bills: 0, sales: 0, collected: 0 };
      month[n].bills++;
      month[n].sales += parseFloat(t.bill_amount || 0);
      month[n].collected += parseFloat(t.amount_received || 0);
      const dt = t.delivered_at ? new Date(t.delivered_at) : null;
      if (dt && dt >= weekStart) {
        if (!week[n]) week[n] = { bills: 0, sales: 0, collected: 0 };
        week[n].bills++;
        week[n].sales += parseFloat(t.bill_amount || 0);
        week[n].collected += parseFloat(t.amount_received || 0);
      }
      if (dt && dt >= todayStart) {
        if (!today[n]) today[n] = { bills: 0, sales: 0, collected: 0 };
        today[n].bills++;
        today[n].sales += parseFloat(t.bill_amount || 0);
        today[n].collected += parseFloat(t.amount_received || 0);
      }
    });
    setAgentPerf({ today, week });
    setAgentPerfMonth(month);
  }

  async function loadAgentTargets() {
    const month = new Date().toISOString().slice(0, 7);
    const { data } = await supabase.from('agent_targets').select('*').eq('month', month);
    if (data) setAgentTargets(data);
  }

  const handleSaveTarget = async () => {
    if (!targetModal) return;
    const { error } = await supabase.from('agent_targets').upsert([{
      agent_name: targetModal.agentName,
      month: targetModal.month,
      sales_target: parseFloat(targetModal.salesTarget) || 0,
      collection_target: parseFloat(targetModal.collectionTarget) || 0,
    }], { onConflict: 'agent_name,month' });
    if (error) return notify('Failed to save target: ' + error.message);
    addToast(`✅ Target saved for ${targetModal.agentName}`);
    setTargetModal(null);
    loadAgentTargets();
  };

  async function handleDeleteAgent(agent) {
    if (!(await confirmDialog(`Remove agent "${agent.full_name}"? They will lose login access but all their past bills will be preserved.`, { danger: true }))) return;
    setIsDeletingAgent(agent.id);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch("/api/delete-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${session?.access_token}` },
        body: JSON.stringify({ userId: agent.id })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      addToast(`✅ Agent "${agent.full_name}" removed. Their bills are preserved.`);
      loadAgentsList();
    } catch (err) {
      notify("Failed to remove agent: " + err.message);
    } finally {
      setIsDeletingAgent(null);
    }
  }

  async function handleDeleteDispatcher(dispatcher) {
    if (!(await confirmDialog(`Remove dispatcher "${dispatcher.full_name}"? They will lose login access.`, { danger: true }))) return;
    setIsDeletingDispatcher(dispatcher.id);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch("/api/delete-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${session?.access_token}` },
        body: JSON.stringify({ userId: dispatcher.id })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      addToast(`✅ Dispatcher "${dispatcher.full_name}" removed.`);
      loadAgentsList('dispatcher');
    } catch (err) {
      notify("Failed to remove dispatcher: " + err.message);
    } finally {
      setIsDeletingDispatcher(null);
    }
  }

  async function loadReturns() {
    const { data } = await supabase
      .from('returns')
      .select('id, return_type, reason, total_credit, created_at, agent_name, transaction_id, transactions(bill_number, shops(name)), return_items(product_name, quantity, unit_price)')
      .order('created_at', { ascending: false })
      .limit(50);
    if (data) setReturnsList(data);
  }

  async function loadAttendance(date) {
    const [{ data: attData }, { data: leaveData }] = await Promise.all([
      supabase.from('attendance').select('agent_name, marked_at, note').eq('date', date),
      supabase.from('leaves').select('agent_name').eq('leave_date', date).eq('status', 'approved'),
    ]);
    setAttendance(attData || []);
    setAttendanceLeaves(leaveData || []);
  }

  async function loadShopVisits() {
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    const { data } = await supabase.from('shop_visits')
      .select('id, agent_name, shop_id, shop_name, visited_at, outcome, note, latitude, longitude, shops(latitude, longitude)')
      .gte('visited_at', todayStart.toISOString())
      .order('visited_at', { ascending: false });
    if (data) setShopVisits(data);
  }

  async function loadExpenses() {
    const { data } = await supabase.from('agent_expenses')
      .select('*')
      .order('expense_date', { ascending: false });
    if (data) setAllExpenses(data);
  }

  async function handleExpenseAction(id, newStatus) {
    const { error } = await supabase.from('agent_expenses').update({ status: newStatus }).eq('id', id);
    if (error) return notify('Failed: ' + error.message);
    setAllExpenses(prev => prev.map(e => e.id === id ? { ...e, status: newStatus } : e));
    addToast(`✅ Expense ${newStatus}`);
  }

  async function loadShops() {
    setIsLoading(true);
    const [{ data: shopsData }, { data: openTx }, { data: partialTx }] = await Promise.all([
      supabase.from('shops').select('*').order('name', { ascending: true }),
      supabase.from('transactions').select('shop_id, bill_amount').in('status', ['draft', 'approved']),
      supabase.from('transactions').select('shop_id, pending_amount').eq('status', 'delivered').gt('pending_amount', 0),
    ]);
    if (shopsData) {
      const withCredit = shopsData.map(shop => {
        const openUsed = (openTx || []).filter(tx => tx.shop_id === shop.id).reduce((s, tx) => s + parseFloat(tx.bill_amount || 0), 0);
        const partialUsed = (partialTx || []).filter(tx => tx.shop_id === shop.id).reduce((s, tx) => s + parseFloat(tx.pending_amount || 0), 0);
        return { ...shop, credit_used: openUsed + partialUsed };
      });
      setShopsList(withCredit);
    }
    setIsLoading(false);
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

  async function loadBeatPlan() {
    const { data } = await supabase
      .from('beat_plans')
      .select('id, day_of_week, employee_name, shop_id, shops(name)')
      .order('day_of_week', { ascending: true });
    if (data) setBeatPlan(data);
  }

  async function loadInvoiceSettings() {
    setIsLoading(true);
    const { data } = await supabase.from('invoice_settings')
      .select('*').eq('owner_id', profile?.id ?? '').maybeSingle();
    if (data) {
      setInvoiceSettings(data);
      if (data.template_mode === 'upload' && data.logo_url) setLetterheadUrl(data.logo_url);
    }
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

  useEffect(() => {
    if (isReadyToPrint && selectedPrintInvoice) {
      window.print();
      setIsReadyToPrint(false);
      setSelectedPrintInvoice(null);
    }
  }, [isReadyToPrint, selectedPrintInvoice]);

  useEffect(() => {
    try { sessionStorage.setItem('et_dashboard_active_tab', activeTab); } catch (_) {}
    setSelectedOrder(null);
    setSelectedBillLedger(null);
    setSelectedAgentForOrder('');
    setDeliveryForm(null);
    loadPendingLeaveRequests();
    if (activeTab === 'pending') { loadPendingOrders(); loadActiveAgentsList(); loadDailyBriefing(); loadCreditAlerts(); }
    else if (activeTab === 'history') loadHistoryLedger();
    else if (activeTab === 'finance') { calculateFinancialMetrics(dateRange); loadReturns(); loadAgentTargets(); loadExpenses(); }
    else if (activeTab === 'shops') { loadShops(); loadRouteMapLocations(); loadActiveAgentsList(); if (can('shops')) loadMasterProducts(); }
    else if (activeTab === 'routes') { loadBeatPlan(); loadShops(); loadActiveAgentsList(); loadRouteMapLocations(); }
    else if (activeTab === 'settings') { loadMasterProducts(); loadActiveAgentsList(); loadAgentsList('agent'); loadAgentsList('dispatcher'); loadAllLeaveRequests(); loadAgentTargets(); loadAgentPerformance(); loadShopVisits(); loadAttendance(attendanceDate); loadInvoiceSettings(); }
  }, [activeTab]);

  const handleSaveInvoiceSettings = async () => {
    setIsSavingSettings(true);
    setSettingsSaved('');
    try {
      const payload = { ...invoiceSettings, owner_id: profile?.id, updated_at: new Date().toISOString() };
      const { data: existing } = await supabase.from('invoice_settings').select('id').eq('owner_id', profile?.id).maybeSingle();
      if (existing) {
        await supabase.from('invoice_settings').update(payload).eq('owner_id', profile?.id);
      } else {
        await supabase.from('invoice_settings').insert([payload]);
      }
      setSettingsSaved('✅ Settings saved successfully!');
    } catch (err) {
      setSettingsSaved('❌ Failed to save: ' + err.message);
    } finally { setIsSavingSettings(false); }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'].includes(file.type)) {
      return notify('Only PNG, JPG, or SVG images allowed for logo.');
    }
    setIsUploadingLogo(true);
    const fileName = `logo-${profile?.id}-${Date.now()}.${file.name.split('.').pop()}`;
    const { error } = await supabase.storage.from('invoice-assets').upload(fileName, file, { upsert: true });
    if (error) { notify('Upload failed: ' + error.message); setIsUploadingLogo(false); return; }
    const { data: urlData } = supabase.storage.from('invoice-assets').getPublicUrl(fileName);
    setInvoiceSettings({ ...invoiceSettings, logo_url: urlData.publicUrl });
    setIsUploadingLogo(false);
  };

  const handleLetterheadUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'].includes(file.type)) {
      return notify('Only PNG, JPG, or PDF files allowed for letterhead.');
    }
    setIsUploadingLetterhead(true);
    const fileName = `letterhead-${profile?.id}-${Date.now()}.${file.name.split('.').pop()}`;
    const { error } = await supabase.storage.from('invoice-assets').upload(fileName, file, { upsert: true });
    if (error) { notify('Upload failed: ' + error.message); setIsUploadingLetterhead(false); return; }
    const { data: urlData } = supabase.storage.from('invoice-assets').getPublicUrl(fileName);
    setLetterheadUrl(urlData.publicUrl);
    setInvoiceSettings({ ...invoiceSettings, logo_url: urlData.publicUrl, template_mode: 'upload' });
    setIsUploadingLetterhead(false);
  };

  const handleInviteAgent = async () => {
    if (!newAgentName.trim() || !newAgentEmail.trim()) return notify('Please enter both name and email.');
    setIsAddingAgent(true); setInviteMessage('');
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch('/api/invite-agent', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
        body: JSON.stringify({ email: newAgentEmail.trim(), full_name: newAgentName.trim(), role: 'agent' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setInviteMessage(`✅ Invitation sent to ${newAgentEmail}`);
      setNewAgentName(''); setNewAgentEmail('');
    } catch (err) { setInviteMessage(`❌ Error: ${err.message}`); }
    finally { setIsAddingAgent(false); }
  };

  const handleInviteDispatcher = async () => {
    if (!newDispatcherName.trim() || !newDispatcherEmail.trim()) return notify('Please enter both name and email.');
    setIsAddingDispatcher(true); setDispatcherInviteMessage('');
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch('/api/invite-agent', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
        body: JSON.stringify({ email: newDispatcherEmail.trim(), full_name: newDispatcherName.trim(), role: 'dispatcher', permissions: newDispatcherPermissions })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setDispatcherInviteMessage(`✅ Invitation sent to ${newDispatcherEmail}`);
      setNewDispatcherName(''); setNewDispatcherEmail(''); setNewDispatcherPermissions([]);
      loadAgentsList('dispatcher');
    } catch (err) { setDispatcherInviteMessage(`❌ Error: ${err.message}`); }
    finally { setIsAddingDispatcher(false); }
  };

  const handleUpdatePermissions = async (dispatcherId) => {
    setIsSavingPermissions(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch('/api/update-permissions', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
        body: JSON.stringify({ userId: dispatcherId, permissions: editPermissionsDraft })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      addToast('✅ Access updated');
      setEditingPermissionsFor(null);
      loadAgentsList('dispatcher');
    } catch (err) { notify('Failed to update access: ' + err.message); }
    finally { setIsSavingPermissions(false); }
  };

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

  function exportFinanceExcel() {
    const wb = XLSX.utils.book_new();

    // Sheet 1: Summary
    const summaryRows = [
      ['Metric', 'Value (INR)'],
      ['Total Sales', financials.totalSales],
      ['Total Collected', financials.totalCollected],
      ['Total Outstanding', financials.totalOutstanding],
      ['Cash Collected', financials.cashCollected],
      ['UPI Collected', financials.upiCollected],
      ['Cheque Collected', financials.chequeCollected],
      ['Collection Efficiency %', financials.totalSales > 0 ? Math.round((financials.totalCollected / financials.totalSales) * 100) : 0],
      ['Aging 0-7 days', financials.aging07],
      ['Aging 8-15 days', financials.aging815],
      ['Aging 16-30 days', financials.aging1630],
      ['Aging 30+ days', financials.aging30plus],
    ];
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
    wsSummary['!cols'] = [{ wch: 28 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

    // Sheet 2: Agent Rankings
    const hasTargets = dateRange === 'month' && agentTargets.length > 0;
    const agentHeader = hasTargets
      ? ['Agent', 'Bills', 'Sales (INR)', 'Sales Target (INR)', 'Sales vs Target %', 'Collected (INR)', 'Collection Target (INR)', 'Collection vs Target %', 'Efficiency %']
      : ['Agent', 'Bills', 'Sales (INR)', 'Collected (INR)', 'Efficiency %'];
    const agentRows = [agentHeader];
    Object.entries(financials.agentRankings || {})
      .sort((a, b) => b[1].sales - a[1].sales)
      .forEach(([name, d]) => {
        const tgt = hasTargets ? agentTargets.find(t => t.agent_name === name) : null;
        const eff = d.sales > 0 ? Math.round((d.collected / d.sales) * 100) : 0;
        if (hasTargets) {
          const sPct = tgt?.sales_target > 0 ? Math.round(d.sales / tgt.sales_target * 100) : '';
          const cPct = tgt?.collection_target > 0 ? Math.round(d.collected / tgt.collection_target * 100) : '';
          agentRows.push([name, d.count, d.sales, tgt?.sales_target || '', sPct !== '' ? sPct + '%' : '—', d.collected, tgt?.collection_target || '', cPct !== '' ? cPct + '%' : '—', eff]);
        } else {
          agentRows.push([name, d.count, d.sales, d.collected, eff]);
        }
      });
    const wsAgents = XLSX.utils.aoa_to_sheet(agentRows);
    wsAgents['!cols'] = hasTargets
      ? [{ wch: 20 }, { wch: 8 }, { wch: 16 }, { wch: 18 }, { wch: 16 }, { wch: 16 }, { wch: 22 }, { wch: 22 }, { wch: 12 }]
      : [{ wch: 20 }, { wch: 8 }, { wch: 16 }, { wch: 16 }, { wch: 14 }];
    XLSX.utils.book_append_sheet(wb, wsAgents, 'Agent Rankings');

    // Sheet 3: Pending Bills
    const pendingRows = [['Bill No', 'Shop', 'Date', 'Bill Amount (INR)', 'Pending (INR)']];
    (financials.shopPendingBills || []).forEach(b => {
      pendingRows.push([b.billNumber, b.shopName, b.date, b.total, b.pending]);
    });
    const wsPending = XLSX.utils.aoa_to_sheet(pendingRows);
    wsPending['!cols'] = [{ wch: 16 }, { wch: 22 }, { wch: 14 }, { wch: 18 }, { wch: 14 }];
    XLSX.utils.book_append_sheet(wb, wsPending, 'Pending Bills');

    const label = dateRange === 'today' ? 'Today' : dateRange === 'week' ? 'ThisWeek' : dateRange === 'month' ? 'ThisMonth' : 'Custom';
    XLSX.writeFile(wb, `EasyTrack_Finance_${label}_${new Date().toISOString().split('T')[0]}.xlsx`);
  }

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

  function exportFinancePdf() {
    const pdfHasTargets = dateRange === 'month' && agentTargets.length > 0;
    const pctColor = (pct) => pct >= 100 ? '#16a34a' : pct >= 75 ? '#d97706' : '#dc2626';
    const agentRows = Object.entries(financials.agentRankings || {})
      .sort((a, b) => b[1].sales - a[1].sales)
      .map(([name, d], i) => {
        const tgt = pdfHasTargets ? agentTargets.find(t => t.agent_name === name) : null;
        const sPct = tgt?.sales_target > 0 ? Math.min(100, Math.round(d.sales / tgt.sales_target * 100)) : null;
        const cPct = tgt?.collection_target > 0 ? Math.min(100, Math.round(d.collected / tgt.collection_target * 100)) : null;
        const eff = d.sales > 0 ? Math.round((d.collected / d.sales) * 100) : 0;
        const tgtCols = pdfHasTargets
          ? `<td style="text-align:center;font-weight:bold;color:${sPct !== null ? pctColor(sPct) : '#94a3b8'}">${sPct !== null ? sPct + '%' : '—'}</td>
             <td style="text-align:center;font-weight:bold;color:${cPct !== null ? pctColor(cPct) : '#94a3b8'}">${cPct !== null ? cPct + '%' : '—'}</td>`
          : '';
        return `<tr style="background:${i % 2 === 0 ? '#fff' : '#f8fafc'}">
          <td>${name}</td><td style="text-align:center">${d.count}</td>
          <td style="text-align:right">₹${d.sales.toLocaleString('en-IN')}</td>
          <td style="text-align:right;color:#16a34a">₹${d.collected.toLocaleString('en-IN')}</td>
          <td style="text-align:center">${eff}%</td>
          ${tgtCols}
        </tr>`;
      }).join('');
    const agentThead = pdfHasTargets
      ? '<tr><th>Agent</th><th>Bills</th><th>Sales</th><th>Collected</th><th>Efficiency</th><th>Sales vs Target</th><th>Collection vs Target</th></tr>'
      : '<tr><th>Agent</th><th>Bills</th><th>Sales</th><th>Collected</th><th>Efficiency</th></tr>';
    const agentColspan = pdfHasTargets ? 7 : 5;
    const pendingRows = (financials.shopPendingBills || [])
      .map((b, i) => `<tr style="background:${i % 2 === 0 ? '#fff' : '#f8fafc'}">
        <td>${b.billNumber}</td><td>${b.shopName}</td><td>${b.date}</td>
        <td style="text-align:right">₹${parseFloat(b.total).toLocaleString('en-IN')}</td>
        <td style="text-align:right;color:#dc2626">₹${parseFloat(b.pending).toLocaleString('en-IN')}</td>
      </tr>`).join('');
    const label = dateRange === 'today' ? 'Today' : dateRange === 'week' ? 'This Week' : dateRange === 'month' ? 'This Month' : 'Custom Range';
    const eff = financials.totalSales > 0 ? Math.round((financials.totalCollected / financials.totalSales) * 100) : 0;
    const win = window.open('', '_blank');
    win.document.write(`<!DOCTYPE html><html><head><title>EasyTrack Finance Report</title>
    <style>body{font-family:Arial,sans-serif;padding:20px;color:#0f172a}h1{font-size:18px;margin-bottom:4px}h2{font-size:14px;margin:24px 0 10px;border-bottom:2px solid #0f172a;padding-bottom:6px}
    p.sub{font-size:12px;color:#64748b;margin:0 0 16px}.cards{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:8px}.card{border:1px solid #e2e8f0;border-radius:6px;padding:12px 16px;min-width:140px}
    .card .label{font-size:10px;color:#64748b;font-weight:bold;text-transform:uppercase}.card .val{font-size:20px;font-weight:bold;margin-top:4px}
    table{width:100%;border-collapse:collapse;font-size:12px}th{background:#0f172a;color:#fff;padding:8px 10px;text-align:left}td{padding:7px 10px;border-bottom:1px solid #e2e8f0}
    @media print{body{padding:10px}}</style></head><body>
    <h1>EasyTrack — Financial Report</h1>
    <p class="sub">Period: ${label} &nbsp;|&nbsp; Generated: ${new Date().toLocaleString('en-IN')}${pdfHasTargets ? ' &nbsp;|&nbsp; 🎯 Targets included' : ''}</p>
    <div class="cards">
      <div class="card"><div class="label">Total Sales</div><div class="val">₹${financials.totalSales.toLocaleString('en-IN')}</div></div>
      <div class="card"><div class="label" style="color:#16a34a">Collected</div><div class="val" style="color:#16a34a">₹${financials.totalCollected.toLocaleString('en-IN')}</div></div>
      <div class="card"><div class="label" style="color:#dc2626">Outstanding</div><div class="val" style="color:#dc2626">₹${financials.totalOutstanding.toLocaleString('en-IN')}</div></div>
      <div class="card" style="background:#0f172a"><div class="label" style="color:#94a3b8">Efficiency</div><div class="val" style="color:#4ade80">${eff}%</div></div>
    </div>
    <h2>Agent Rankings</h2>
    <table><thead>${agentThead}</thead><tbody>${agentRows || '<tr><td colspan="' + agentColspan + '" style="color:#64748b;text-align:center">No data</td></tr>'}</tbody></table>
    <h2>Pending Bills (${(financials.shopPendingBills || []).length})</h2>
    <table><thead><tr><th>Bill No</th><th>Shop</th><th>Date</th><th>Total</th><th>Pending</th></tr></thead><tbody>${pendingRows || '<tr><td colspan="5" style="color:#64748b;text-align:center">No pending bills</td></tr>'}</tbody></table>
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

  async function loadPendingLeaveRequests() {
    const { data } = await supabase
      .from('leaves')
      .select('*')
      .eq('status', 'pending')
      .order('leave_date', { ascending: true });
    if (data) setPendingLeaveRequests(data);
  }

  async function loadAllLeaveRequests() {
    const { data } = await supabase
      .from('leaves')
      .select('*')
      .order('leave_date', { ascending: false });
    if (data) setAllLeaveRequests(data);
  }

  async function reassignDeliveriesForLeave(agentName, agentId, date) {
    const { data: bills } = await supabase.from('transactions').select('id').eq('employee_name', agentName).eq('status', 'approved');
    if (!bills || bills.length === 0) return 0;
    const { data: allProfiles } = await supabase.from('profiles').select('id, full_name').eq('role', 'agent').neq('id', agentId);
    if (!allProfiles || allProfiles.length === 0) return 0;
    const { data: onLeave } = await supabase.from('leaves').select('agent_name').eq('leave_date', date).eq('status', 'approved');
    const onLeaveNames = new Set((onLeave || []).map(l => l.agent_name));
    const available = allProfiles.filter(a => !onLeaveNames.has(a.full_name));
    if (available.length === 0) return 0;
    const workloads = await Promise.all(available.map(async (agent) => {
      const { count } = await supabase.from('transactions').select('id', { count: 'exact' }).eq('employee_name', agent.full_name).eq('status', 'approved');
      return { ...agent, workload: count || 0 };
    }));
    workloads.sort((a, b) => a.workload - b.workload);
    let reassigned = 0;
    for (let i = 0; i < bills.length; i++) {
      const assignTo = workloads[i % workloads.length];
      await supabase.from('transactions').update({ employee_name: assignTo.full_name }).eq('id', bills[i].id);
      reassigned++;
    }
    return reassigned;
  }

  async function handleLeaveAction(group, newStatus) {
    const { error } = await supabase.from('leaves').update({ status: newStatus }).in('id', group.ids);
    if (error) { addToast('❌ ' + error.message); return; }
    if (newStatus === 'approved') {
      let totalReassigned = 0;
      const cur = new Date(group.startDate), end = new Date(group.endDate);
      while (cur <= end) {
        totalReassigned += await reassignDeliveriesForLeave(group.agent_name, group.agent_id, cur.toISOString().slice(0, 10));
        cur.setDate(cur.getDate() + 1);
      }
      addToast(`✅ Approved ${group.agent_name}'s leave. ${totalReassigned} bill${totalReassigned === 1 ? '' : 's'} reassigned.`);
    }
    loadAllLeaveRequests();
    loadPendingLeaveRequests();
  }

  async function loadAgentProfile(agent) {
    setSelectedAgentProfile(agent);
    setIsLoadingProfile(true);
    const now = new Date();
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

    // Get bills this month
    const { data: bills } = await supabase
      .from('transactions')
      .select('bill_amount, amount_received, status, created_at')
      .eq('employee_name', agent.full_name)
      .gte('created_at', firstOfMonth);

    // Get all leaves
    const { data: leaves } = await supabase
      .from('leaves')
      .select('leave_date, reason')
      .eq('agent_name', agent.full_name)
      .eq('status', 'approved')
      .order('leave_date', { ascending: false });

    // Calculate working days this month
    const daysInMonth = now.getDate();
    const leavesThisMonth = (leaves || []).filter(l => {
      const d = new Date(l.leave_date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const workingDays = daysInMonth - leavesThisMonth.length;

    // Calculate performance
    const totalSales = (bills || []).reduce((s, b) => s + parseFloat(b.bill_amount || 0), 0);
    const totalCollected = (bills || []).reduce((s, b) => s + parseFloat(b.amount_received || 0), 0);

    setAgentProfileData({
      billsThisMonth: (bills || []).length,
      totalSales,
      totalCollected,
      collectionRate: totalSales > 0 ? Math.round((totalCollected / totalSales) * 100) : 0,
      workingDays,
      leavesThisMonth: leavesThisMonth.length,
      allLeaves: leaves || []
    });
    setIsLoadingProfile(false);
  }

  // Capture GPS for route start
  const captureRouteStartGps = () => {
    setIsCapturingRouteGps(true);
    if (!navigator.geolocation) { notify('GPS not supported'); setIsCapturingRouteGps(false); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => { setRouteStartCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setIsCapturingRouteGps(false); },
      () => { notify('Could not get location'); setIsCapturingRouteGps(false); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Calculate distance between two coordinates (Haversine formula)
  const calcDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng/2) * Math.sin(dLng/2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  };

  // Nearest neighbor route optimization
  const generateOptimizedRoute = async () => {
    if (!routeAgent) return notify('Please select an agent first.');

    // Get start coordinates
    let startLat, startLng;
    if (routeStartMode === 'gps') {
      if (!routeStartCoords) return notify('Please capture your current location first.');
      startLat = routeStartCoords.lat;
      startLng = routeStartCoords.lng;
    } else {
      if (!customStartLat || !customStartLng) return notify('Please enter custom coordinates.');
      startLat = parseFloat(customStartLat);
      startLng = parseFloat(customStartLng);
    }

    setIsGeneratingRoute(true);

    // 1. Try today's beat plan first
    const todayDow = new Date().getDay();
    const { data: beatData } = await supabase
      .from('beat_plans')
      .select('shops(id, name, phone_number, latitude, longitude)')
      .eq('employee_name', routeAgent)
      .eq('day_of_week', todayDow);

    let shops = (beatData || [])
      .map(b => b.shops)
      .filter(s => s && s.latitude && s.longitude);

    // 2. Fetch pending orders for this agent — merge with beat plan and mark shops
    const { data: pendingTx } = await supabase
      .from('transactions')
      .select('shop_id, bill_number, bill_amount')
      .eq('employee_name', routeAgent)
      .eq('status', 'approved');

    const pendingShopIds = new Set((pendingTx || []).map(t => t.shop_id));
    const pendingByShop = {};
    (pendingTx || []).forEach(t => {
      if (!pendingByShop[t.shop_id]) pendingByShop[t.shop_id] = [];
      pendingByShop[t.shop_id].push(t.bill_number);
    });

    // If no beat plan, fall back to pending order shops
    if (shops.length === 0) {
      const shopIds = [...pendingShopIds];
      if (shopIds.length > 0) {
        const { data: shopData } = await supabase
          .from('shops')
          .select('id, name, phone_number, latitude, longitude')
          .in('id', shopIds)
          .not('latitude', 'is', null);
        shops = shopData || [];
      }
    } else {
      // Merge: add any pending-order shops not already in beat plan
      const beatShopIds = new Set(shops.map(s => s.id));
      const extraIds = [...pendingShopIds].filter(id => !beatShopIds.has(id));
      if (extraIds.length > 0) {
        const { data: extraShops } = await supabase
          .from('shops')
          .select('id, name, phone_number, latitude, longitude')
          .in('id', extraIds)
          .not('latitude', 'is', null);
        shops = [...shops, ...(extraShops || [])];
      }
    }

    if (shops.length === 0) {
      setIsGeneratingRoute(false);
      return notify(`No beat plan or pending orders with GPS found for ${routeAgent}.`);
    }

    // Mark each shop with pending order info
    shops = shops.map(s => ({ ...s, pendingBills: pendingByShop[s.id] || [] }));

    // Nearest neighbor algorithm — pending-order shops get a 20% distance bonus
    let remaining = [...shops];
    let route = [];
    let currentLat = startLat;
    let currentLng = startLng;
    let totalDist = 0;

    while (remaining.length > 0) {
      let nearestIdx = 0;
      let nearestDist = Infinity;

      remaining.forEach((shop, i) => {
        let d = calcDistance(currentLat, currentLng, parseFloat(shop.latitude), parseFloat(shop.longitude));
        if (shop.pendingBills?.length > 0) d *= 0.8; // 20% priority boost for pending orders
        if (d < nearestDist) { nearestDist = d; nearestIdx = i; }
      });

      const nearest = remaining[nearestIdx];
      const distFromPrev = calcDistance(currentLat, currentLng, parseFloat(nearest.latitude), parseFloat(nearest.longitude));
      totalDist += distFromPrev;

      route.push({ ...nearest, distanceFromPrev: distFromPrev.toFixed(1) });
      currentLat = parseFloat(nearest.latitude);
      currentLng = parseFloat(nearest.longitude);
      remaining.splice(nearestIdx, 1);
    }

    setOptimizedRoute(route);
    setRouteTotalDistance(totalDist.toFixed(1));
    setIsGeneratingRoute(false);
  };

  // Generate Google Maps URL with all waypoints
  const generateGoogleMapsUrl = () => {
    if (optimizedRoute.length === 0) return '#';
    const origin = routeStartCoords ? `${routeStartCoords.lat},${routeStartCoords.lng}` : `${customStartLat},${customStartLng}`;
    const destination = `${optimizedRoute[optimizedRoute.length-1].latitude},${optimizedRoute[optimizedRoute.length-1].longitude}`;
    const waypoints = optimizedRoute.slice(0, -1).map(s => `${s.latitude},${s.longitude}`).join('|');
    return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&waypoints=${waypoints}&travelmode=driving`;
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

  const tabStyle = (tab) => ({
    padding: '12px 16px', backgroundColor: activeTab === tab ? '#1e293b' : 'transparent',
    borderRadius: '6px', color: activeTab === tab ? '#38bdf8' : '#94a3b8',
    fontWeight: 'bold', cursor: 'pointer', fontSize: '13px',
    border: 'none', width: '100%', textAlign: 'left', fontFamily: 'inherit', display: 'block'
  });

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', display: 'flex', color: '#0f172a', fontFamily: 'sans-serif', position: 'relative' }}>

      {/* Mobile backdrop — sidebar */}
      {isMobile && sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 40 }} />
      )}
      {/* Mobile backdrop — drawers */}
      {isMobile && ((selectedBillLedger && activeTab === 'history') || (selectedOrder && activeTab === 'pending')) && (
        <MobileDrawerBackdrop
            setSelectedBillLedger={setSelectedBillLedger}
            setSelectedOrder={setSelectedOrder}
          />
      )}

      {/* Sidebar */}
      <aside aria-label="Main navigation" style={{ width: '260px', backgroundColor: '#0f172a', padding: '25px', color: '#ffffff', display: 'flex', flexDirection: 'column', flexShrink: 0, ...(isMobile ? { position: 'fixed', top: 0, left: sidebarOpen ? 0 : '-280px', height: '100vh', zIndex: 50, transition: 'left 0.25s ease', overflowY: 'auto' } : {}) }} className="no-print">
        <div style={{ marginBottom: '24px' }}>
          <Logo variant="dark" height={42} />
          <span style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginTop: '6px', fontWeight: 600, letterSpacing: '0.04em' }}>HQ CONTROL ROOM</span>
        </div>
        {(() => {
          // Group consecutive pending days for the same agent+reason into one range,
          // so a single 4-day request shows as one line instead of four.
          const buckets = new Map();
          for (const leave of pendingLeaveRequests) {
            const key = `${leave.agent_id}||${leave.reason}`;
            if (!buckets.has(key)) buckets.set(key, []);
            buckets.get(key).push(leave);
          }
          const groups = [];
          for (const bucket of buckets.values()) {
            const sortedBucket = [...bucket].sort((a, b) => a.leave_date.localeCompare(b.leave_date));
            let current = null;
            for (const leave of sortedBucket) {
              const isConsecutive = current && (new Date(leave.leave_date) - new Date(current.endDate)) === 86400000;
              if (current && isConsecutive) {
                current.endDate = leave.leave_date;
              } else {
                current = { agent_name: leave.agent_name, startDate: leave.leave_date, endDate: leave.leave_date };
                groups.push(current);
              }
            }
          }
          groups.sort((a, b) => a.startDate.localeCompare(b.startDate));
          if (!can('settings') || groups.length === 0) return null;
          return (
            <div style={{ backgroundColor: '#1e293b', borderRadius: '8px', padding: '12px', marginBottom: '20px', border: '1px solid #7c3aed' }} onClick={() => { setActiveTab('settings'); setSettingsSubTab('team'); }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <span style={{ backgroundColor: '#7c3aed', color: '#fff', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 'bold', flexShrink: 0 }}>{groups.length}</span>
                <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#c4b5fd' }}>Leave Requests</span>
              </div>
              {groups.slice(0, 3).map((g, i) => (
                <div key={i} style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>
                  🏖️ {g.agent_name} — {g.startDate === g.endDate
                    ? new Date(g.startDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
                    : `${new Date(g.startDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} – ${new Date(g.endDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}`}
                </div>
              ))}
            </div>
          );
        })()}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 }}>
          {can('today') && <button type="button" onClick={() => handleNavClick('pending')} aria-current={activeTab === 'pending' ? 'page' : undefined} style={tabStyle('pending')}>🏠 {t('today')}</button>}
          {can('dispatch') && <button type="button" onClick={() => handleNavClick('history')} aria-current={activeTab === 'history' ? 'page' : undefined} style={tabStyle('history')}>📜 {t('dispatch')}</button>}
          {can('finance') && <button type="button" onClick={() => handleNavClick('finance')} aria-current={activeTab === 'finance' ? 'page' : undefined} style={tabStyle('finance')}>📈 {t('finance')}</button>}
          {can('shops') && <button type="button" onClick={() => handleNavClick('shops')} aria-current={activeTab === 'shops' ? 'page' : undefined} style={tabStyle('shops')}>🏪 {t('shops')}</button>}
          {can('routes') && <button type="button" onClick={() => handleNavClick('routes')} aria-current={activeTab === 'routes' ? 'page' : undefined} style={tabStyle('routes')}>🗺️ {t('routes')}</button>}
        </nav>
        {can('settings') && <button type="button" onClick={() => handleNavClick('settings')} aria-current={activeTab === 'settings' ? 'page' : undefined} style={{ ...tabStyle('settings'), marginTop: '8px' }}>⚙️ {t('settings')}</button>}
        <div style={{ borderTop: '1px solid #1e293b', paddingTop: '20px', marginTop: '20px' }}>
          <p style={{ margin: '0 0 4px', fontSize: '13px', fontWeight: 'bold', color: '#f8fafc' }}>{profile?.full_name || 'Owner'}</p>
          <p style={{ margin: '0 0 14px', fontSize: '11px', color: '#64748b' }}>{profile?.email}</p>
          <button onClick={signOut} style={{ width: '100%', padding: '10px', backgroundColor: '#1e293b', color: '#94a3b8', border: '1px solid #334155', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>{t('sign_out')}</button>
        </div>
      </aside>

      {/* Main Container with Sticky Top KPI Bar */}
      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <StickyKpiBar
          sales={financials.totalSales}
          collected={financials.totalCollected}
          outstanding={financials.totalOutstanding}
          activeAgentsCount={activeAgents.length}
        />

        <main style={{ flexGrow: 1, padding: isMobile ? '16px 16px calc(74px + env(safe-area-inset-bottom))' : '40px', boxSizing: 'border-box', minWidth: 0 }} className="no-print">
        <header style={{ marginBottom: '28px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          {isMobile && (
            <button onClick={() => setSidebarOpen(true)} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', padding: '4px 6px', color: '#1e293b', flexShrink: 0, lineHeight: 1 }}>☰</button>
          )}
          <h1 style={{ margin: '0', fontSize: isMobile ? '20px' : '28px', fontWeight: 'bold', color: '#1e293b' }}>
            {activeTab === 'pending' && t('today_orders')}
            {activeTab === 'history' && t('dispatch')}
            {activeTab === 'finance' && t('finance')}
            {activeTab === 'shops' && t('shops')}
            {activeTab === 'routes' && t('routes')}
            {activeTab === 'settings' && t('settings')}
          </h1>
        </header>

        {(() => {
          const lowStock = productsCatalog.filter(p =>
            p.is_active !== false &&
            (p.low_stock_threshold || 10) > 0 &&
            p.inventory_stock <= (p.low_stock_threshold || 10)
          );
          if (lowStock.length === 0) return null;
          return (
            <div style={{ backgroundColor: '#fef3c7', border: '1px solid #f59e0b', borderRadius: '8px', padding: '16px 20px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <span style={{ fontSize: '16px' }}>⚠️</span>
                <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#92400e' }}>
                  {lowStock.length} product{lowStock.length > 1 ? 's' : ''} need restocking
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {lowStock.map(p => {
                  const threshold = p.low_stock_threshold || 10;
                  return (
                    <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fffbeb', border: '1px solid #fcd34d', borderRadius: '6px', padding: '10px 14px', flexWrap: 'wrap', gap: '8px' }}>
                      <div>
                        <span style={{ fontWeight: '600', fontSize: '14px', color: '#0f172a' }}>{p.name}</span>
                        <span style={{ marginLeft: '10px', fontSize: '13px', color: '#dc2626', fontWeight: 'bold' }}>{p.inventory_stock} units left</span>
                        <span style={{ marginLeft: '6px', fontSize: '12px', color: '#92400e' }}>(min: {threshold})</span>
                      </div>
                      <button
                        onClick={() => { setRestockModal({ id: p.id, name: p.name, currentStock: p.inventory_stock }); setRestockQty(''); }}
                        style={{ padding: '6px 14px', backgroundColor: '#f59e0b', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                        + Restock
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        <div style={{ display: 'flex', gap: '30px', alignItems: 'flex-start' }}>
          <div style={{ flexGrow: 1 }}>
            {isLoading ? (
              <p style={{ padding: '20px', color: '#64748b' }}>Loading...</p>

            ) : activeTab === 'pending' ? (
              <PendingTab
                briefing={briefing}
                creditAlerts={creditAlerts}
                handleNavClick={handleNavClick}
                handleReviewClick={handleReviewClick}
                overdueRef={overdueRef}
                pendingOrders={pendingOrders}
                profile={profile}
                waLink={waLink}
              />

            ) : activeTab === 'history' ? (
              <HistoryTab
                deliveryForm={deliveryForm}
                exportLedgerExcel={exportLedgerExcel}
                exportLedgerPdf={exportLedgerPdf}
                fetchAndPrintInvoice={fetchAndPrintInvoice}
                filteredLedger={filteredLedger}
                handleFinalizeDelivery={handleFinalizeDelivery}
                handleLogPayment={handleLogPayment}
                historyOrders={historyOrders}
                isUpdating={isUpdating}
                ledgerAgentFilter={ledgerAgentFilter}
                ledgerSearch={ledgerSearch}
                ledgerStatusFilter={ledgerStatusFilter}
                loadBillPayments={loadBillPayments}
                logPaymentForm={logPaymentForm}
                setDeliveryForm={setDeliveryForm}
                setEmailModal={setEmailModal}
                setEmailRecipient={setEmailRecipient}
                setLedgerAgentFilter={setLedgerAgentFilter}
                setLedgerSearch={setLedgerSearch}
                setLedgerStatusFilter={setLedgerStatusFilter}
                setLogPaymentForm={setLogPaymentForm}
                waLink={waLink}
              />

            ) : activeTab === 'finance' ? (
              <FinanceTab
                agentTargets={agentTargets}
                allExpenses={allExpenses}
                calculateFinancialMetrics={calculateFinancialMetrics}
                chartType={chartType}
                customFrom={customFrom}
                customTo={customTo}
                dateRange={dateRange}
                expenseAgentFilter={expenseAgentFilter}
                expenseStatusFilter={expenseStatusFilter}
                exportFinanceExcel={exportFinanceExcel}
                exportFinancePdf={exportFinancePdf}
                exportPendingBillsExcel={exportPendingBillsExcel}
                financials={financials}
                handleExpenseAction={handleExpenseAction}
                returnsList={returnsList}
                selectedShopFilter={selectedShopFilter}
                setChartType={setChartType}
                setCustomFrom={setCustomFrom}
                setCustomTo={setCustomTo}
                setDateRange={setDateRange}
                setExpenseAgentFilter={setExpenseAgentFilter}
                setExpenseStatusFilter={setExpenseStatusFilter}
                setSelectedShopFilter={setSelectedShopFilter}
              />

            ) : activeTab === 'shops' ? (
              <ShopsTab
                addToast={addToast}
                can={can}
                capturingGpsFor={capturingGpsFor}
                handleNavClick={handleNavClick}
                isAddingShop={isAddingShop}
                isMobile={isMobile}
                loadShopPrices={loadShopPrices}
                loadShops={loadShops}
                newShopAddress={newShopAddress}
                newShopName={newShopName}
                newShopPhone={newShopPhone}
                pricingShopId={pricingShopId}
                registeredShops={registeredShops}
                resetShopPriceToMrp={resetShopPriceToMrp}
                saveShopPrice={saveShopPrice}
                savingShopPriceFor={savingShopPriceFor}
                setCapturingGpsFor={setCapturingGpsFor}
                setIsAddingShop={setIsAddingShop}
                setNewShopAddress={setNewShopAddress}
                setNewShopName={setNewShopName}
                setNewShopPhone={setNewShopPhone}
                setShopDirSearch={setShopDirSearch}
                setShopPricingRows={setShopPricingRows}
                setShopsList={setShopsList}
                setShopsViewMode={setShopsViewMode}
                shopDirSearch={shopDirSearch}
                shopPricingRows={shopPricingRows}
                shopsList={shopsList}
                shopsViewMode={shopsViewMode}
                supabase={supabase}
                t={t}
              />

            ) : activeTab === 'routes' ? (
              <RoutesTab
                activeAgents={activeAgents}
                beatNewAgent={beatNewAgent}
                beatNewDay={beatNewDay}
                beatNewShop={beatNewShop}
                beatPlan={beatPlan}
                captureRouteStartGps={captureRouteStartGps}
                customStartLat={customStartLat}
                customStartLng={customStartLng}
                generateGoogleMapsUrl={generateGoogleMapsUrl}
                generateOptimizedRoute={generateOptimizedRoute}
                isAddingBeat={isAddingBeat}
                isCapturingRouteGps={isCapturingRouteGps}
                isGeneratingRoute={isGeneratingRoute}
                loadBeatPlan={loadBeatPlan}
                optimizedRoute={optimizedRoute}
                registeredShops={registeredShops}
                routeAgent={routeAgent}
                routeStartCoords={routeStartCoords}
                routeStartMode={routeStartMode}
                routeTotalDistance={routeTotalDistance}
                setBeatNewAgent={setBeatNewAgent}
                setBeatNewDay={setBeatNewDay}
                setBeatNewShop={setBeatNewShop}
                setCustomStartLat={setCustomStartLat}
                setCustomStartLng={setCustomStartLng}
                setIsAddingBeat={setIsAddingBeat}
                setRouteAgent={setRouteAgent}
                setRouteStartMode={setRouteStartMode}
                shopsList={shopsList}
                supabase={supabase}
              />

            ) : activeTab === 'settings' ? (
              <SettingsTab
                PERMISSION_OPTIONS={PERMISSION_OPTIONS}
                activeAgents={activeAgents}
                addToast={addToast}
                agentPerf={agentPerf}
                agentPerfMonth={agentPerfMonth}
                agentPerfView={agentPerfView}
                agentTargets={agentTargets}
                agentsList={agentsList}
                allLeaveRequests={allLeaveRequests}
                attendance={attendance}
                attendanceDate={attendanceDate}
                attendanceLeaves={attendanceLeaves}
                calcDistance={calcDistance}
                dispatcherInviteMessage={dispatcherInviteMessage}
                dispatchersList={dispatchersList}
                editPermissionsDraft={editPermissionsDraft}
                editingPermissionsFor={editingPermissionsFor}
                expandedLeaveGroups={expandedLeaveGroups}
                handleDeleteAgent={handleDeleteAgent}
                handleDeleteDispatcher={handleDeleteDispatcher}
                handleInviteAgent={handleInviteAgent}
                handleInviteDispatcher={handleInviteDispatcher}
                handleLeaveAction={handleLeaveAction}
                handleLetterheadUpload={handleLetterheadUpload}
                handleLogoUpload={handleLogoUpload}
                handleSaveInvoiceSettings={handleSaveInvoiceSettings}
                handleUpdatePermissions={handleUpdatePermissions}
                inviteMessage={inviteMessage}
                invoiceSettings={invoiceSettings}
                isAddingAgent={isAddingAgent}
                isAddingDispatcher={isAddingDispatcher}
                isDeletingAgent={isDeletingAgent}
                isDeletingDispatcher={isDeletingDispatcher}
                isMobile={isMobile}
                isSavingPermissions={isSavingPermissions}
                isSavingSettings={isSavingSettings}
                isSendingTestEmail={isSendingTestEmail}
                isUploadingLetterhead={isUploadingLetterhead}
                isUploadingLogo={isUploadingLogo}
                leaveAgentFilter={leaveAgentFilter}
                leaveStatusFilter={leaveStatusFilter}
                letterheadUrl={letterheadUrl}
                loadAgentProfile={loadAgentProfile}
                loadAttendance={loadAttendance}
                loadMasterProducts={loadMasterProducts}
                loadShopVisits={loadShopVisits}
                newAgentEmail={newAgentEmail}
                newAgentName={newAgentName}
                newDispatcherEmail={newDispatcherEmail}
                newDispatcherName={newDispatcherName}
                newDispatcherPermissions={newDispatcherPermissions}
                productsCatalog={productsCatalog}
                setAgentPerfView={setAgentPerfView}
                setAttendanceDate={setAttendanceDate}
                setEditPermissionsDraft={setEditPermissionsDraft}
                setEditingPermissionsFor={setEditingPermissionsFor}
                setExpandedLeaveGroups={setExpandedLeaveGroups}
                setInvoiceSettings={setInvoiceSettings}
                setIsSendingTestEmail={setIsSendingTestEmail}
                setLeaveAgentFilter={setLeaveAgentFilter}
                setLeaveStatusFilter={setLeaveStatusFilter}
                setNewAgentEmail={setNewAgentEmail}
                setNewAgentName={setNewAgentName}
                setNewDispatcherEmail={setNewDispatcherEmail}
                setNewDispatcherName={setNewDispatcherName}
                setNewDispatcherPermissions={setNewDispatcherPermissions}
                setProductsCatalog={setProductsCatalog}
                setSettingsSubTab={setSettingsSubTab}
                setSmtpTestEmail={setSmtpTestEmail}
                setSmtpTestResult={setSmtpTestResult}
                setTargetModal={setTargetModal}
                settingsSaved={settingsSaved}
                settingsSubTab={settingsSubTab}
                shopVisits={shopVisits}
                smtpTestEmail={smtpTestEmail}
                smtpTestResult={smtpTestResult}
                supabase={supabase}
              />

            ) : null}
          </div>


          {/* ── AGENT PROFILE MODAL ── */}
          {selectedAgentProfile && (
            <AgentProfileModal
            agentProfileData={agentProfileData}
            agentTargets={agentTargets}
            isLoadingProfile={isLoadingProfile}
            selectedAgentProfile={selectedAgentProfile}
            setAgentProfileData={setAgentProfileData}
            setSelectedAgentProfile={setSelectedAgentProfile}
            setTargetModal={setTargetModal}
          />
          )}

          {/* Email Invoice Modal */}
          {emailModal && (
            <EmailInvoiceModal
            emailModal={emailModal}
            emailRecipient={emailRecipient}
            handleSendInvoiceEmail={handleSendInvoiceEmail}
            isSendingEmail={isSendingEmail}
            setEmailModal={setEmailModal}
            setEmailRecipient={setEmailRecipient}
          />
          )}

          {/* Restock Modal */}
          {restockModal && (
            <RestockModal
            handleRestock={handleRestock}
            restockModal={restockModal}
            restockQty={restockQty}
            setRestockModal={setRestockModal}
            setRestockQty={setRestockQty}
          />
          )}

          {/* Target Modal */}
          {targetModal && (
            <TargetModal
            handleSaveTarget={handleSaveTarget}
            setTargetModal={setTargetModal}
            targetModal={targetModal}
          />
          )}

          {/* Bill Payment History Drawer */}
          {selectedBillLedger && activeTab === 'history' && (
            <BillLedgerDrawer
            billPaymentHistory={billPaymentHistory}
            isMobile={isMobile}
            selectedBillLedger={selectedBillLedger}
            setSelectedBillLedger={setSelectedBillLedger}
          />
          )}

          {/* Order Review Drawer */}
          {selectedOrder && activeTab === 'pending' && (
            <OrderReviewDrawer
            activeAgents={activeAgents}
            handleApproveAndRelease={handleApproveAndRelease}
            handleQuantityEdit={handleQuantityEdit}
            handleUpdateDraft={handleUpdateDraft}
            isMobile={isMobile}
            isUpdating={isUpdating}
            orderItems={orderItems}
            selectedAgentForOrder={selectedAgentForOrder}
            selectedOrder={selectedOrder}
            setSelectedAgentForOrder={setSelectedAgentForOrder}
            setSelectedOrder={setSelectedOrder}
          />
          )}
        </div>
      </main>

      {/* ── TOAST NOTIFICATIONS ── */}
      {toasts.length > 0 && (
        <div style={{ position: 'fixed', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '10px', ...(isMobile ? { bottom: 'calc(74px + env(safe-area-inset-bottom))', left: '16px', right: '16px' } : { bottom: '24px', right: '24px', maxWidth: '360px' }) }}>
          {toasts.map(t => (
            <div key={t.id} style={{ backgroundColor: '#1e293b', color: '#f8fafc', padding: '14px 18px', borderRadius: '8px', fontSize: '14px', boxShadow: '0 4px 20px rgba(0,0,0,0.25)', maxWidth: '340px', display: 'flex', alignItems: 'flex-start', gap: '12px', borderLeft: '4px solid #f59e0b' }}>
              <span style={{ flex: 1, lineHeight: '1.4' }}>{t.message}</span>
              <button onClick={() => setToasts(prev => prev.filter(x => x.id !== t.id))} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '16px', padding: '0', lineHeight: 1 }}>✕</button>
            </div>
          ))}
        </div>
      )}

      {/* ── PRINT INVOICE ── */}
      {selectedPrintInvoice && (
        <PrintInvoiceModal
            invoiceSettings={invoiceSettings}
            selectedPrintInvoice={selectedPrintInvoice}
          />
      )}

      {/* Mobile bottom nav */}
      {isMobile && (
        <nav className="no-print" style={{ position: 'fixed', bottom: 0, left: 0, right: 0, backgroundColor: '#0f172a', borderTop: '1px solid #1e293b', display: 'flex', zIndex: 45, paddingBottom: 'env(safe-area-inset-bottom)' }}>
          {[
            { tab: 'pending',  icon: '🏠', label: 'Today'    },
            { tab: 'history',  icon: '🚚', label: 'Dispatch' },
            { tab: 'finance',  icon: '📊', label: 'Finance'  },
            { tab: 'shops',    icon: '🏪', label: 'Shops'    },
            { tab: 'settings', icon: '⚙️', label: 'Settings' },
          ].filter(({ tab }) => can(TAB_PERMISSION[tab] || tab)).map(({ tab, icon, label }) => {
            const isActive = activeTab === tab;
            return (
              <button key={tab} type="button" aria-label={label} aria-current={isActive ? 'page' : undefined} onClick={() => handleNavClick(tab)} style={{ flex: 1, minHeight: '48px', boxSizing: 'border-box', padding: '6px 2px', border: 'none', background: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '3px', cursor: 'pointer', color: isActive ? '#38bdf8' : '#64748b', borderTop: `2px solid ${isActive ? '#38bdf8' : 'transparent'}`, transition: 'color 0.15s' }}>
                <span style={{ fontSize: isActive ? '19px' : '17px', lineHeight: 1, padding: '2px 10px', borderRadius: '10px', backgroundColor: isActive ? 'rgba(56,189,248,0.15)' : 'transparent', transition: 'all 0.15s' }}>{icon}</span>
                <span style={{ fontSize: '10px', fontWeight: isActive ? '700' : '600', whiteSpace: 'nowrap' }}>{label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Floating Network & Sync Indicator */}
      <OfflineSyncWidget supabase={supabase} />

      <style jsx global>{`
        @media print {
          body > div > div > aside,
          body > div > div > main,
          .no-print {
            display: none !important;
          }
          .print-only-container {
            display: block !important;
            width: 100% !important;
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            margin: 0 !important;
            padding: 20px !important;
            background: #ffffff !important;
            z-index: 9999 !important;
          }
          @page { margin: 1.6cm; size: A4; }
        }
      `}</style>

        {/* Owner AI Q&A Assistant Widget */}
        <OwnerAiAssistantWidget
          financials={financials}
          activeAgents={activeAgents}
          productsCatalog={productsCatalog}
          registeredShops={registeredShops}
        />
      </div>
    </div>
  );
}

export default withAuth(OwnerDashboard, ['owner', 'dispatcher']);