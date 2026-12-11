import { useState, useEffect, useRef } from 'react';
import { useAuth, withAuth } from '../hooks/useAuth';
import Logo from '../components/Logo';
import OfflineSyncWidget from '../components/ui/OfflineSyncWidget';
import StickyKpiBar from '../components/ui/StickyKpiBar';
import OwnerAiAssistantWidget from '../components/ui/OwnerAiAssistantWidget';
import { useLanguage } from '../lib/i18n';
import useToasts from '../hooks/dashboard/useToasts';
import useTeam from '../hooks/dashboard/useTeam';
import useRoutes from '../hooks/dashboard/useRoutes';
import useShops from '../hooks/dashboard/useShops';
import useFinance from '../hooks/dashboard/useFinance';
import useOrders from '../hooks/dashboard/useOrders';
import useLedger from '../hooks/dashboard/useLedger';
import useInvoiceSettings from '../hooks/dashboard/useInvoiceSettings';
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
  const [isLoading, setIsLoading] = useState(true);
  const [settingsSubTab, setSettingsSubTab] = useState('team');
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Data and handlers live in per-domain hooks (hooks/dashboard)
  const {
    addToast,
    setToasts,
    toasts,
  } = useToasts();
  const {
    activeAgents,
    agentPerf,
    agentPerfMonth,
    agentPerfView,
    agentProfileData,
    agentsList,
    allLeaveRequests,
    attendance,
    attendanceDate,
    attendanceLeaves,
    dispatcherInviteMessage,
    dispatchersList,
    editPermissionsDraft,
    editingPermissionsFor,
    expandedLeaveGroups,
    handleDeleteAgent,
    handleDeleteDispatcher,
    handleInviteAgent,
    handleInviteDispatcher,
    handleLeaveAction,
    handleUpdatePermissions,
    inviteMessage,
    isAddingAgent,
    isAddingDispatcher,
    isDeletingAgent,
    isDeletingDispatcher,
    isLoadingProfile,
    isSavingPermissions,
    leaveAgentFilter,
    leaveStatusFilter,
    loadActiveAgentsList,
    loadAgentPerformance,
    loadAgentProfile,
    loadAgentsList,
    loadAllLeaveRequests,
    loadAttendance,
    loadPendingLeaveRequests,
    loadShopVisits,
    newAgentEmail,
    newAgentName,
    newDispatcherEmail,
    newDispatcherName,
    newDispatcherPermissions,
    pendingLeaveRequests,
    selectedAgentProfile,
    setAgentPerfView,
    setAgentProfileData,
    setAttendanceDate,
    setEditPermissionsDraft,
    setEditingPermissionsFor,
    setExpandedLeaveGroups,
    setLeaveAgentFilter,
    setLeaveStatusFilter,
    setNewAgentEmail,
    setNewAgentName,
    setNewDispatcherEmail,
    setNewDispatcherName,
    setNewDispatcherPermissions,
    setSelectedAgentProfile,
    shopVisits,
  } = useTeam({ addToast, supabase });
  const {
    calcDistance,
    captureRouteStartGps,
    customStartLat,
    customStartLng,
    generateGoogleMapsUrl,
    generateOptimizedRoute,
    isCapturingRouteGps,
    isGeneratingRoute,
    optimizedRoute,
    routeAgent,
    routeStartCoords,
    routeStartMode,
    routeTotalDistance,
    setCustomStartLat,
    setCustomStartLng,
    setRouteAgent,
    setRouteStartMode,
  } = useRoutes({ supabase });
  const {
    allActiveProducts,
    beatNewAgent,
    beatNewDay,
    beatNewShop,
    beatPlan,
    capturingGpsFor,
    isAddingBeat,
    isAddingShop,
    loadBeatPlan,
    loadMasterProducts,
    loadRouteMapLocations,
    loadShopPrices,
    loadShops,
    newShopAddress,
    newShopName,
    newShopPhone,
    pricingShopId,
    productsCatalog,
    registeredShops,
    resetShopPriceToMrp,
    saveShopPrice,
    savingShopPriceFor,
    selectedShopFilter,
    setBeatNewAgent,
    setBeatNewDay,
    setBeatNewShop,
    setCapturingGpsFor,
    setIsAddingBeat,
    setIsAddingShop,
    setNewShopAddress,
    setNewShopName,
    setNewShopPhone,
    setProductsCatalog,
    setSelectedShopFilter,
    setShopDirSearch,
    setShopPricingRows,
    setShopsList,
    setShopsViewMode,
    shopDirSearch,
    shopPricingRows,
    shopsList,
    shopsViewMode,
  } = useShops({ addToast, setIsLoading, supabase });
  const {
    agentTargets,
    allExpenses,
    calculateFinancialMetrics,
    chartType,
    customFrom,
    customTo,
    dateRange,
    expenseAgentFilter,
    expenseStatusFilter,
    exportFinanceExcel,
    exportFinancePdf,
    financials,
    handleExpenseAction,
    handleSaveTarget,
    loadAgentTargets,
    loadExpenses,
    loadReturns,
    returnsList,
    setChartType,
    setCustomFrom,
    setCustomTo,
    setDateRange,
    setExpenseAgentFilter,
    setExpenseStatusFilter,
    setTargetModal,
    targetModal,
  } = useFinance({ addToast, setIsLoading, supabase });
  const {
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
  } = useOrders({ addToast, allActiveProducts, financials, loadMasterProducts, profile, selectedShopFilter, setIsLoading, supabase });
  const {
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
  } = useLedger({ addToast, setIsLoading, setIsUpdating, supabase });
  const {
    handleLetterheadUpload,
    handleLogoUpload,
    handleSaveInvoiceSettings,
    invoiceSettings,
    isSavingSettings,
    isSendingTestEmail,
    isUploadingLetterhead,
    isUploadingLogo,
    letterheadUrl,
    loadInvoiceSettings,
    setInvoiceSettings,
    setIsSendingTestEmail,
    setSmtpTestEmail,
    setSmtpTestResult,
    settingsSaved,
    smtpTestEmail,
    smtpTestResult,
  } = useInvoiceSettings({ profile, setIsLoading, supabase });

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

  const waLink = (phone, message) => {
    if (!phone) return null;
    let n = phone.replace(/[\s\-\(\)\+]/g, '');
    if (n.length === 10) n = '91' + n;
    return `https://wa.me/${n}?text=${encodeURIComponent(message)}`;
  };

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