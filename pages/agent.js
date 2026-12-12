import { useState, useEffect } from 'react';
import { useAuth, withAuth } from '../hooks/useAuth';
import { subscribeOutbox } from '../lib/offlineStore';
import { startSyncEngine } from '../lib/syncEngine';
import OfflineSyncWidget from '../components/ui/OfflineSyncWidget';
import SignaturePad from '../components/ui/SignaturePad';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useLanguage } from '../lib/i18n';
import InterVanTransferModal from '../components/van/InterVanTransferModal';
import useToasts from '../hooks/agent/useToasts';
import useBooking from '../hooks/agent/useBooking';
import useDelivery from '../hooks/agent/useDelivery';
import useExpenses from '../hooks/agent/useExpenses';
import useLeave from '../hooks/agent/useLeave';
import BookingTab from '../components/agent/tabs/BookingTab';
import DeliveryTab from '../components/agent/tabs/DeliveryTab';
import ReturnsTab from '../components/agent/tabs/ReturnsTab';
import ExpensesTab from '../components/agent/tabs/ExpensesTab';
import LeaveTab from '../components/agent/tabs/LeaveTab';
import UpiQrModal from '../components/agent/overlays/UpiQrModal';

function AgentPortal() {
  const { supabase, profile, signOut } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window === 'undefined') return 'booking';
    return sessionStorage.getItem('et_agent_active_tab') || 'booking';
  });
  useEffect(() => {
    try { sessionStorage.setItem('et_agent_active_tab', activeTab); } catch (_) {}
  }, [activeTab]);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [shopSearchText, setShopSearchText] = useState('');
  const [shopSearchResults, setShopSearchResults] = useState([]);
  const EXPENSE_CATEGORIES = [
    { name: 'Fuel', icon: '⛽' },
    { name: 'Food', icon: '🥣' },
    { name: 'Travel', icon: '🚌' },
    { name: 'Phone recharge', icon: '📱' },
    { name: 'Toll', icon: '🛣️' },
    { name: 'Parking', icon: '🅿️' },
    { name: 'Other', icon: '⋯' },
  ];
  const todayStr = new Date().toISOString().split('T')[0];

  // Data and handlers live in per-domain hooks (hooks/agent)
  const {
    addToast,
    setToasts,
    toasts,
  } = useToasts();
  const {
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
  } = useBooking({ addToast, profile, setShopSearchText, supabase });
  const {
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
  } = useDelivery({ addToast, productCatalog, profile, selectedEmployee, setShopSearchResults, setShopSearchText, supabase });
  const {
    approvedThisMonth,
    claimedThisMonth,
    expenseAmount,
    expenseCategory,
    expenseDate,
    expenseFilter,
    expenseNote,
    filteredExpenses,
    handleReceiptSelect,
    handleSubmitExpense,
    isSubmittingExpense,
    loadMyExpenses,
    receiptPreview,
    setExpenseAmount,
    setExpenseCategory,
    setExpenseDate,
    setExpenseFilter,
    setExpenseNote,
  } = useExpenses({ addToast, profile, selectedEmployee, supabase });
  const {
    handleApplyLeave,
    isApplyingLeave,
    isLoadingLeaves,
    leaveEndDate,
    leaveHistory,
    leaveMessage,
    leaveReason,
    leaveStartDate,
    loadLeaveHistory,
    setLeaveEndDate,
    setLeaveReason,
    setLeaveStartDate,
  } = useLeave({ profile, supabase });

  const waLink = (phone, message) => {
    if (!phone) return null;
    let n = phone.replace(/[\s\-\(\)\+]/g, '');
    if (n.length === 10) n = '91' + n;
    return `https://wa.me/${n}?text=${encodeURIComponent(message)}`;
  };

  useEffect(() => {
    loadInitialData();
    if (profile?.role === 'agent' && profile?.full_name) {
      setSelectedEmployee(profile.full_name);
    }
    loadMyTarget();
  }, [profile]);

  useEffect(() => {
    if (!profile?.full_name) return;
    loadMyOpenBills();
  }, [profile?.full_name]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const unsubscribe = subscribeOutbox(setOutboxItems);
    const stopSyncEngine = startSyncEngine(supabase);
    return () => {
      unsubscribe();
      stopSyncEngine();
    };
  }, []);

  useEffect(() => {
    if (activeTab === 'leave' && profile?.id) loadLeaveHistory();
    if (activeTab === 'delivery') { loadTodaysBeat(); loadPeriodStats(); loadTodayCheckIns(); loadTodayAttendance(); loadVanBalance(); }
    if (activeTab === 'returns') loadMyReturnData();
    if (activeTab === 'expenses') loadMyExpenses();
  }, [activeTab, profile, selectedEmployee]);

  useEffect(() => {
    if (!shopSearchText.trim()) { setShopSearchResults([]); return; }
    const filtered = shops.filter(s => s.name.toLowerCase().includes(shopSearchText.toLowerCase()));
    setShopSearchResults(filtered.slice(0, 8));
  }, [shopSearchText, shops]);

  const tabStyle = (tab) => ({
    flex: 1, padding: '10px 6px', border: 'none', borderRadius: '6px',
    fontWeight: 'bold', fontSize: '12px', cursor: 'pointer',
    backgroundColor: activeTab === tab ? '#ffffff' : 'transparent',
    color: activeTab === tab ? '#2563eb' : '#475569',
    lineHeight: '1.3', textAlign: 'center'
  });

  return (
    <div style={{ backgroundColor: '#ffffff', minHeight: '100vh', padding: `20px 20px calc(${activeTab === 'booking' ? 148 : 74}px + env(safe-area-inset-bottom))`, color: '#0f172a' }}>
      <div style={{ fontFamily: 'sans-serif', maxWidth: '500px', margin: '0 auto' }}>

        <header style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h1 style={{ margin: '0', color: '#1e293b', fontSize: '28px', fontWeight: 'bold' }}>EasyTrack</h1>
          <p style={{ margin: '5px 0 0', color: '#64748b', fontSize: '14px' }}>Route Systems Portal</p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginTop: '10px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '20px', padding: '4px 14px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#16a34a', display: 'inline-block' }}></span>
            <span style={{ fontSize: '13px', color: '#166534', fontWeight: '500' }}>{profile?.full_name || selectedEmployee || 'Field Agent'}</span>
            <button onClick={signOut} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '12px', cursor: 'pointer', padding: '0 0 0 6px', borderLeft: '1px solid #d1fae5' }}>Sign out</button>
            <div style={{ marginLeft: 'auto' }}>
              <LanguageSwitcher />
            </div>
          </div>
          {outboxItems.length > 0 && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '8px', backgroundColor: '#fef9c3', border: '1px solid #fde68a', borderRadius: '20px', padding: '4px 14px' }}>
              <span style={{ fontSize: '12px', color: '#854d0e', fontWeight: '600' }}>🔄 {outboxItems.length} pending sync</span>
            </div>
          )}
        </header>

        {/* Tabs */}
        <div style={{ display: 'flex', borderRadius: '8px', backgroundColor: '#f1f5f9', padding: '4px', marginBottom: '25px', gap: '2px' }}>
          <button type="button" onClick={() => setActiveTab('booking')} aria-current={activeTab === 'booking' ? 'page' : undefined} style={tabStyle('booking')}>{t('book_order_tab')}</button>
          <button type="button" onClick={() => setActiveTab('delivery')} aria-current={activeTab === 'delivery' ? 'page' : undefined} style={tabStyle('delivery')}>{t('deliver_tab')}</button>
          <button type="button" onClick={() => setActiveTab('returns')} aria-current={activeTab === 'returns' ? 'page' : undefined} style={tabStyle('returns')}>{t('returns_tab')}</button>
          <button type="button" onClick={() => setActiveTab('expenses')} aria-current={activeTab === 'expenses' ? 'page' : undefined} style={tabStyle('expenses')}>{t('expenses_tab')}</button>
          <button type="button" onClick={() => setActiveTab('leave')} aria-current={activeTab === 'leave' ? 'page' : undefined} style={tabStyle('leave')}>{t('leave_tab')}</button>
        </div>

        {/* ── PHASE 1: BOOK ORDER ── */}
        {activeTab === 'booking' ? (
          <BookingTab
                addOrderItemRow={addOrderItemRow}
                bookingProductSearch={bookingProductSearch}
                captureGpsLocation={captureGpsLocation}
                captureShopGpsLocation={captureShopGpsLocation}
                decrementQty={decrementQty}
                gpsStatus={gpsStatus}
                handleRowPriceChange={handleRowPriceChange}
                handleShopSelect={handleShopSelect}
                handleSubmitOrder={handleSubmitOrder}
                incrementQty={incrementQty}
                isCapturingShopGps={isCapturingShopGps}
                isNewShop={isNewShop}
                lastSubmittedOrder={lastSubmittedOrder}
                myMonthCollected={myMonthCollected}
                myMonthSales={myMonthSales}
                myTarget={myTarget}
                newShopName={newShopName}
                orderItems={orderItems}
                productCatalog={productCatalog}
                profile={profile}
                removeOrderItemRow={removeOrderItemRow}
                selectProductForRow={selectProductForRow}
                selectedShop={selectedShop}
                selectedShopData={selectedShopData}
                selectedShopMissingGps={selectedShopMissingGps}
                setBookingProductSearch={setBookingProductSearch}
                setIsNewShop={setIsNewShop}
                setLastSubmittedOrder={setLastSubmittedOrder}
                setNewShopName={setNewShopName}
                setSelectedShop={setSelectedShop}
                setSelectedShopData={setSelectedShopData}
                setShopCreditInfo={setShopCreditInfo}
                setShopGpsStatus={setShopGpsStatus}
                setShopLastOrder={setShopLastOrder}
                setShopPriceOverrides={setShopPriceOverrides}
                setWhatsappNumber={setWhatsappNumber}
                shopCreditInfo={shopCreditInfo}
                shopGpsStatus={shopGpsStatus}
                shopLastOrder={shopLastOrder}
                shopPriceOverrides={shopPriceOverrides}
                shops={shops}
                whatsappNumber={whatsappNumber}
              />

        ) : activeTab === 'delivery' ? (
          /* ── PHASE 2: DELIVER & COLLECT ── */
          <DeliveryTab
                amountReceived={amountReceived}
                checkInNote={checkInNote}
                checkInOutcome={checkInOutcome}
                deliveredBills={deliveredBills}
                eodSummary={eodSummary}
                generateEodSummary={generateEodSummary}
                generateMyRoute={generateMyRoute}
                handleCheckIn={handleCheckIn}
                handleConfirmDelivery={handleConfirmDelivery}
                handleDeliveryShopSelect={handleDeliveryShopSelect}
                handleMarkPresent={handleMarkPresent}
                handleOpenReturnForm={handleOpenReturnForm}
                handleSubmitReturn={handleSubmitReturn}
                handleSubmitVanLoad={handleSubmitVanLoad}
                isCheckingIn={isCheckingIn}
                isGeneratingEod={isGeneratingEod}
                isLoadingBills={isLoadingBills}
                isLoadingRoute={isLoadingRoute}
                isMarkingAttendance={isMarkingAttendance}
                isOfflineBillsView={isOfflineBillsView}
                isProcessingDelivery={isProcessingDelivery}
                isSubmittingReturn={isSubmittingReturn}
                isSubmittingVanLoad={isSubmittingVanLoad}
                lastPayment={lastPayment}
                matchedOrder={matchedOrder}
                myMonthCollected={myMonthCollected}
                myMonthSales={myMonthSales}
                myRoute={myRoute}
                myRouteDist={myRouteDist}
                myTarget={myTarget}
                outboxItems={outboxItems}
                ownerCompanyName={ownerCompanyName}
                ownerUpiId={ownerUpiId}
                paymentMode={paymentMode}
                pendingBills={pendingBills}
                periodStats={periodStats}
                periodView={periodView}
                productCatalog={productCatalog}
                returnFormBill={returnFormBill}
                returnItems={returnItems}
                returnReason={returnReason}
                returnType={returnType}
                selectedDeliveryShop={selectedDeliveryShop}
                setAmountReceived={setAmountReceived}
                setCheckInNote={setCheckInNote}
                setCheckInOutcome={setCheckInOutcome}
                setEodSummary={setEodSummary}
                setLastPayment={setLastPayment}
                setMatchedOrder={setMatchedOrder}
                setPaymentMode={setPaymentMode}
                setPendingBills={setPendingBills}
                setPeriodView={setPeriodView}
                setReturnFormBill={setReturnFormBill}
                setReturnItems={setReturnItems}
                setReturnReason={setReturnReason}
                setReturnType={setReturnType}
                setSelectedDeliveryShop={setSelectedDeliveryShop}
                setShopSearchText={setShopSearchText}
                setShopStatement={setShopStatement}
                setShowMyRoute={setShowMyRoute}
                setShowShopStatement={setShowShopStatement}
                setShowUpiQr={setShowUpiQr}
                setShowVanLoadForm={setShowVanLoadForm}
                setTodayCheckIns={setTodayCheckIns}
                setVanLoadDraft={setVanLoadDraft}
                setVanSearch={setVanSearch}
                shopSearchResults={shopSearchResults}
                shopSearchText={shopSearchText}
                shopStatement={shopStatement}
                showMyRoute={showMyRoute}
                showShopStatement={showShopStatement}
                showVanLoadForm={showVanLoadForm}
                todayAttendance={todayAttendance}
                todayCheckIns={todayCheckIns}
                todaysBeat={todaysBeat}
                vanDelivered={vanDelivered}
                vanLoad={vanLoad}
                vanLoadDraft={vanLoadDraft}
                vanSearch={vanSearch}
                waLink={waLink}
              />

        ) : activeTab === 'returns' ? (
          /* ── RETURNS TAB ── */
          <ReturnsTab
                handleOpenReturnForm={handleOpenReturnForm}
                handleSubmitReturn={handleSubmitReturn}
                isSubmittingReturn={isSubmittingReturn}
                myDeliveredBills={myDeliveredBills}
                myReturns={myReturns}
                returnFormBill={returnFormBill}
                returnItems={returnItems}
                returnReason={returnReason}
                returnType={returnType}
                setReturnFormBill={setReturnFormBill}
                setReturnItems={setReturnItems}
                setReturnReason={setReturnReason}
                setReturnType={setReturnType}
              />

        ) : activeTab === 'expenses' ? (
          /* ── EXPENSES TAB ── */
          <ExpensesTab
                EXPENSE_CATEGORIES={EXPENSE_CATEGORIES}
                approvedThisMonth={approvedThisMonth}
                claimedThisMonth={claimedThisMonth}
                expenseAmount={expenseAmount}
                expenseCategory={expenseCategory}
                expenseDate={expenseDate}
                expenseFilter={expenseFilter}
                expenseNote={expenseNote}
                filteredExpenses={filteredExpenses}
                handleReceiptSelect={handleReceiptSelect}
                handleSubmitExpense={handleSubmitExpense}
                isSubmittingExpense={isSubmittingExpense}
                receiptPreview={receiptPreview}
                setExpenseAmount={setExpenseAmount}
                setExpenseCategory={setExpenseCategory}
                setExpenseDate={setExpenseDate}
                setExpenseFilter={setExpenseFilter}
                setExpenseNote={setExpenseNote}
              />

        ) : (
          /* ── LEAVE TAB ── */
          <LeaveTab
                handleApplyLeave={handleApplyLeave}
                isApplyingLeave={isApplyingLeave}
                isLoadingLeaves={isLoadingLeaves}
                leaveEndDate={leaveEndDate}
                leaveHistory={leaveHistory}
                leaveMessage={leaveMessage}
                leaveReason={leaveReason}
                leaveStartDate={leaveStartDate}
                setLeaveEndDate={setLeaveEndDate}
                setLeaveReason={setLeaveReason}
                setLeaveStartDate={setLeaveStartDate}
                todayStr={todayStr}
              />
        )}
      </div>

      {/* UPI QR Modal */}
      {showUpiQr && ownerUpiId && (
        <UpiQrModal
            amountReceived={amountReceived}
            matchedOrder={matchedOrder}
            ownerCompanyName={ownerCompanyName}
            ownerUpiId={ownerUpiId}
            setShowUpiQr={setShowUpiQr}
          />
      )}

      {/* Proof of Delivery (POD) Signature Modal */}
      {showSignatureModal && (
        <div role="dialog" aria-modal="true" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 350, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <SignaturePad
            onSave={(sigDataUrl) => {
              setPodSignatureUrl(sigDataUrl);
              setShowSignatureModal(false);
              addToast('✅ POD Signature captured!');
            }}
            onCancel={() => setShowSignatureModal(false)}
          />
        </div>
      )}

      {/* Sticky order total bar */}
      {activeTab === 'booking' && (
        <div style={{ position: 'fixed', bottom: 'calc(58px + env(safe-area-inset-bottom))', left: 0, right: 0, backgroundColor: '#185FA5', zIndex: 90, padding: '14px 20px', boxSizing: 'border-box' }}>
          <div style={{ maxWidth: '500px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
            <div>
              <p style={{ margin: 0, fontSize: '12px', color: 'rgba(255,255,255,0.75)', fontWeight: '500' }}>Order total</p>
              <p style={{ margin: '2px 0 0', fontSize: '24px', fontWeight: 'bold', color: '#ffffff' }}>₹{grandTotal.toLocaleString('en-IN')}</p>
            </div>
            <button type="submit" form="bookOrderForm" disabled={isSubmitting || grandTotal === 0}
              style={{ padding: '14px 28px', backgroundColor: '#ffffff', color: '#185FA5', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: 'bold', cursor: (isSubmitting || grandTotal === 0) ? 'not-allowed' : 'pointer', opacity: (isSubmitting || grandTotal === 0) ? 0.6 : 1, whiteSpace: 'nowrap' }}>
              {isSubmitting ? 'Submitting...' : 'Submit order'}
            </button>
          </div>
        </div>
      )}

      {/* Toast notifications */}
      {toasts.length > 0 && (
        <div style={{ position: 'fixed', bottom: '70px', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', gap: '8px', zIndex: 200, width: 'calc(100% - 32px)', maxWidth: '468px' }}>
          {toasts.map(t => (
            <div key={t.id} style={{ backgroundColor: '#0f172a', color: '#f8fafc', padding: '12px 16px', borderRadius: '8px', fontSize: '14px', fontWeight: '500', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>{t.message}</span>
              <button onClick={() => setToasts(prev => prev.filter(x => x.id !== t.id))} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '16px', padding: '0 0 0 12px', lineHeight: 1 }}>✕</button>
            </div>
          ))}
        </div>
      )}

      {/* Floating Offline & Sync Indicator */}
      <OfflineSyncWidget supabase={supabase} />

      {/* Inter-Van Stock Transfer Modal */}
      {showTransferModal && (
        <InterVanTransferModal
          supabase={supabase}
          currentAgentName={profile?.full_name || 'Agent'}
          activeAgents={activeAgentsList}
          vanLoads={vanLoad}
          onClose={() => setShowTransferModal(false)}
          addToast={addToast}
        />
      )}

      {/* Mobile bottom nav */}
      <nav aria-label="Main navigation" style={{ position: 'fixed', bottom: 0, left: 0, right: 0, backgroundColor: '#ffffff', borderTop: '2px solid #f1f5f9', display: 'flex', zIndex: 100, paddingBottom: 'env(safe-area-inset-bottom)' }}>
        {[
          { tab: 'booking',  icon: '📝', label: t('book_order') },
          { tab: 'delivery', icon: '📦', label: t('deliver')    },
          { tab: 'returns',  icon: '↩',  label: t('returns')    },
          { tab: 'expenses', icon: '💰', label: t('expenses')   },
          { tab: 'leave',    icon: '🏖️', label: t('leave')      },
        ].map(({ tab, icon, label }) => (
          <button key={tab} type="button" aria-current={activeTab === tab ? 'page' : undefined} onClick={() => setActiveTab(tab)} style={{ flex: 1, padding: '10px 4px', border: 'none', background: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', cursor: 'pointer', color: activeTab === tab ? '#2563eb' : '#94a3b8', borderTop: `2px solid ${activeTab === tab ? '#2563eb' : 'transparent'}`, marginTop: '-2px' }}>
            <span style={{ fontSize: '20px', lineHeight: 1 }}>{icon}</span>
            <span style={{ fontSize: '10px', fontWeight: 'bold' }}>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default withAuth(AgentPortal, ['agent', 'owner']);