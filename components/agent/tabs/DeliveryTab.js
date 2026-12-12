import MyRoutePanel from '../delivery/MyRoutePanel';
import ShopCheckInPanel from '../delivery/ShopCheckInPanel';
import DeliveredBillsPanel from '../delivery/DeliveredBillsPanel';
import MatchedOrderPanel from '../delivery/MatchedOrderPanel';


export default function DeliveryTab({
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
  matchedOrder,
  myMonthCollected,
  myMonthSales,
  myRoute,
  myRouteDist,
  myTarget,
  outboxItems,
  ownerCompanyName,
  ownerUpiId,
  paymentMode,
  pendingBills,
  periodStats,
  periodView,
  productCatalog,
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
  setPaymentMode,
  setPendingBills,
  setPeriodView,
  setReturnFormBill,
  setReturnItems,
  setReturnReason,
  setReturnType,
  setSelectedDeliveryShop,
  setShopSearchText,
  setShopStatement,
  setShowMyRoute,
  setShowShopStatement,
  setShowUpiQr,
  setShowVanLoadForm,
  setTodayCheckIns,
  setVanLoadDraft,
  setVanSearch,
  shopSearchResults,
  shopSearchText,
  shopStatement,
  showMyRoute,
  showShopStatement,
  showVanLoadForm,
  todayAttendance,
  todayCheckIns,
  todaysBeat,
  vanDelivered,
  vanLoad,
  vanLoadDraft,
  vanSearch,
  waLink,
}) {
  return (
    <div>

                {/* ── ATTENDANCE BANNER ── */}
                {todayAttendance ? (
                  <div style={{ marginBottom: '14px', padding: '10px 16px', backgroundColor: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '18px' }}>✅</span>
                    <div>
                      <p style={{ margin: 0, fontSize: '13px', fontWeight: 'bold', color: '#15803d' }}>Present today</p>
                      <p style={{ margin: 0, fontSize: '11px', color: '#64748b' }}>Marked at {new Date(todayAttendance.marked_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                ) : (
                  <div style={{ marginBottom: '14px', padding: '14px 16px', backgroundColor: '#eff6ff', borderRadius: '8px', border: '2px solid #bfdbfe', display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <span style={{ fontSize: '22px' }}>🟢</span>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: '14px', fontWeight: 'bold', color: '#1e40af' }}>Start your day</p>
                      <p style={{ margin: 0, fontSize: '12px', color: '#3b82f6' }}>Tap to mark yourself present</p>
                    </div>
                    <button type="button" onClick={handleMarkPresent} disabled={isMarkingAttendance}
                      style={{ padding: '10px 18px', backgroundColor: isMarkingAttendance ? '#94a3b8' : '#2563eb', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: isMarkingAttendance ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap' }}>
                      {isMarkingAttendance ? '...' : '✅ Mark Present'}
                    </button>
                  </div>
                )}

                {/* ── MONTHLY TARGET PROGRESS ── */}
                {myTarget && (() => {
                  const salesPct = myTarget.sales_target > 0 ? Math.min(100, Math.round(myMonthSales / myTarget.sales_target * 100)) : 0;
                  const collPct = myTarget.collection_target > 0 ? Math.min(100, Math.round(myMonthCollected / myTarget.collection_target * 100)) : 0;
                  const hasSales = myTarget.sales_target > 0;
                  const hasColl = myTarget.collection_target > 0;
                  if (!hasSales && !hasColl) return null;
                  const fmt = v => v >= 100000 ? (v / 100000).toFixed(1) + 'L' : v >= 1000 ? (v / 1000).toFixed(1) + 'k' : String(v);
                  return (
                    <div style={{ marginBottom: '14px', padding: '12px 14px', backgroundColor: '#eff6ff', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
                      <p style={{ margin: '0 0 8px', fontSize: '11px', fontWeight: 'bold', color: '#1e40af', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        🎯 {new Date().toLocaleDateString('en-IN', { month: 'long' })} Targets
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {hasSales && (
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '3px' }}>
                              <span style={{ color: '#475569' }}>Sales · ₹{fmt(myMonthSales)} / ₹{fmt(myTarget.sales_target)}</span>
                              <span style={{ fontWeight: 'bold', color: salesPct >= 100 ? '#16a34a' : salesPct >= 70 ? '#d97706' : '#1e40af' }}>{salesPct}%</span>
                            </div>
                            <div style={{ height: '6px', backgroundColor: '#dbeafe', borderRadius: '3px' }}>
                              <div style={{ height: '100%', width: `${salesPct}%`, backgroundColor: salesPct >= 100 ? '#16a34a' : salesPct >= 70 ? '#d97706' : '#2563eb', borderRadius: '3px' }} />
                            </div>
                          </div>
                        )}
                        {hasColl && (
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '3px' }}>
                              <span style={{ color: '#475569' }}>Collection · ₹{fmt(myMonthCollected)} / ₹{fmt(myTarget.collection_target)}</span>
                              <span style={{ fontWeight: 'bold', color: collPct >= 100 ? '#16a34a' : collPct >= 70 ? '#d97706' : '#1e40af' }}>{collPct}%</span>
                            </div>
                            <div style={{ height: '6px', backgroundColor: '#dbeafe', borderRadius: '3px' }}>
                              <div style={{ height: '100%', width: `${collPct}%`, backgroundColor: collPct >= 100 ? '#16a34a' : collPct >= 70 ? '#d97706' : '#2563eb', borderRadius: '3px' }} />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* ── CLOSE DAY BUTTON ── */}
                <div style={{ marginBottom: '14px', display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={generateEodSummary} disabled={isGeneratingEod}
                    style={{ padding: '9px 18px', backgroundColor: isGeneratingEod ? '#94a3b8' : '#0f172a', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: isGeneratingEod ? 'not-allowed' : 'pointer' }}>
                    {isGeneratingEod ? '...' : '🌙 Close Day'}
                  </button>
                </div>

                {/* ── EOD SUMMARY MODAL ── */}
                {eodSummary && (() => {
                  const fmt = v => `₹${v.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
                  const dateLabel = new Date(eodSummary.date + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
                  const msg = [
                    `🌙 *End of Day — ${eodSummary.agentName}*`,
                    `📅 ${dateLabel}`,
                    ``,
                    `📦 Deliveries: ${eodSummary.billCount} bill${eodSummary.billCount !== 1 ? 's' : ''}`,
                    `💰 Collected: ${fmt(eodSummary.totalCollected)} / ${fmt(eodSummary.totalBilled)} billed`,
                    eodSummary.totalPending > 0 ? `⚠️ Outstanding: ${fmt(eodSummary.totalPending)}` : `✅ No outstanding dues`,
                    `🏪 Shop visits: ${eodSummary.visitCount}`,
                    eodSummary.totalExpenses > 0 ? `🧾 Expenses: ${fmt(eodSummary.totalExpenses)}` : null,
                    ``,
                    `_Sent via EasyTrack_`,
                  ].filter(l => l !== null).join('\n');
                  const shareLink = `https://wa.me/?text=${encodeURIComponent(msg)}`;
                  return (
                    <div role="dialog" aria-modal="true" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
                      <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '20px', width: '100%', maxWidth: '420px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: '#0f172a' }}>🌙 Day Summary</h3>
                          <button type="button" onClick={() => setEodSummary(null)} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}>✕</button>
                        </div>
                        <p style={{ margin: '0 0 12px', fontSize: '12px', color: '#64748b' }}>{dateLabel}</p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
                          {[
                            { label: 'Bills Delivered', value: eodSummary.billCount, color: '#2563eb' },
                            { label: 'Collected', value: fmt(eodSummary.totalCollected), color: '#16a34a' },
                            { label: 'Total Billed', value: fmt(eodSummary.totalBilled), color: '#0f172a' },
                            { label: 'Outstanding', value: fmt(eodSummary.totalPending), color: eodSummary.totalPending > 0 ? '#dc2626' : '#16a34a' },
                            { label: 'Shop Visits', value: eodSummary.visitCount, color: '#7c3aed' },
                            { label: 'Expenses', value: fmt(eodSummary.totalExpenses), color: '#b45309' },
                          ].map(({ label, value, color }) => (
                            <div key={label} style={{ padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                              <p style={{ margin: 0, fontSize: '11px', color: '#64748b' }}>{label}</p>
                              <p style={{ margin: '4px 0 0', fontSize: '18px', fontWeight: 'bold', color }}>{value}</p>
                            </div>
                          ))}
                        </div>
                        {eodSummary.deliveries.length > 0 && (
                          <div style={{ marginBottom: '14px' }}>
                            <p style={{ margin: '0 0 8px', fontSize: '12px', fontWeight: 'bold', color: '#475569' }}>Today's Deliveries</p>
                            {eodSummary.deliveries.map((d, i) => (
                              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', backgroundColor: '#f8fafc', borderRadius: '4px', marginBottom: '4px', fontSize: '12px' }}>
                                <span style={{ color: '#1e293b' }}>{d.shops?.name || '—'} · {d.bill_number}</span>
                                <span style={{ fontWeight: '600', color: '#16a34a' }}>{fmt(parseFloat(d.amount_received || 0))}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        <a href={shareLink} target="_blank" rel="noopener noreferrer"
                          style={{ display: 'block', textAlign: 'center', padding: '12px', backgroundColor: '#25d366', color: '#ffffff', textDecoration: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px' }}>
                          📱 Share on WhatsApp
                        </a>
                      </div>
                    </div>
                  );
                })()}

                {/* ── VAN STOCK ── */}
                <div style={{ marginBottom: '14px', padding: '14px', backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: vanLoad.length > 0 || showVanLoadForm ? '12px' : '0' }}>
                    <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>🚚 Van Stock</span>
                    <button type="button" onClick={() => { setShowVanLoadForm(!showVanLoadForm); if (!showVanLoadForm) { const draft = {}; vanLoad.forEach(l => { draft[l.product_id] = l.quantity_loaded; }); setVanLoadDraft(draft); setVanSearch(''); } }}
                      style={{ padding: '6px 14px', backgroundColor: showVanLoadForm ? '#f1f5f9' : '#0f172a', color: showVanLoadForm ? '#475569' : '#ffffff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}>
                      {showVanLoadForm ? '✕ Cancel' : vanLoad.length === 0 ? '📦 Load Van' : '✏️ Edit Load'}
                    </button>
                  </div>

                  {showVanLoadForm && (
                    <div>
                      <input type="text" placeholder="🔍 Filter products..." value={vanSearch} onChange={e => setVanSearch(e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', marginBottom: '10px', boxSizing: 'border-box' }} />
                      <div style={{ maxHeight: '260px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
                        {(vanSearch.trim() ? productCatalog.filter(p => p.name.toLowerCase().includes(vanSearch.toLowerCase())) : productCatalog).map(prod => (
                          <div key={prod.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                            <span style={{ flex: 1, fontSize: '13px', color: '#1e293b' }}>{prod.name}</span>
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>₹{prod.unit_price}</span>
                            <input type="number" min="0" placeholder="0"
                              value={vanLoadDraft[prod.id] || ''}
                              onChange={e => setVanLoadDraft(prev => ({ ...prev, [prod.id]: e.target.value }))}
                              style={{ width: '58px', padding: '6px 8px', borderRadius: '6px', border: '1.5px solid #cbd5e1', textAlign: 'center', fontSize: '14px', fontWeight: 'bold' }} />
                          </div>
                        ))}
                      </div>
                      <button type="button" onClick={handleSubmitVanLoad} disabled={isSubmittingVanLoad}
                        style={{ width: '100%', padding: '12px', backgroundColor: isSubmittingVanLoad ? '#94a3b8' : '#0f172a', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px', cursor: isSubmittingVanLoad ? 'not-allowed' : 'pointer' }}>
                        {isSubmittingVanLoad ? 'Saving...' : '💾 Save Van Load'}
                      </button>
                    </div>
                  )}

                  {!showVanLoadForm && vanLoad.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {vanLoad.map(load => {
                        const deliveredQty = vanDelivered.filter(d => d.product_id === load.product_id).reduce((s, d) => s + (d.quantity || 0), 0);
                        const remaining = Math.max(0, load.quantity_loaded - deliveredQty);
                        const pct = load.quantity_loaded > 0 ? Math.round((remaining / load.quantity_loaded) * 100) : 0;
                        const barColor = pct > 50 ? '#16a34a' : pct > 20 ? '#d97706' : '#dc2626';
                        return (
                          <div key={load.product_id} style={{ padding: '8px 10px', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                              <span style={{ fontSize: '13px', color: '#1e293b', fontWeight: '500' }}>{load.product_name}</span>
                              <span style={{ fontSize: '13px', fontWeight: 'bold', color: barColor }}>{remaining} <span style={{ color: '#94a3b8', fontWeight: 'normal' }}>/ {load.quantity_loaded}</span></span>
                            </div>
                            <div style={{ height: '4px', backgroundColor: '#e2e8f0', borderRadius: '2px' }}>
                              <div style={{ height: '100%', width: `${pct}%`, backgroundColor: barColor, borderRadius: '2px', transition: 'width 0.3s' }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {!showVanLoadForm && vanLoad.length === 0 && (
                    <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>No stock loaded today. Tap "Load Van" to begin.</p>
                  )}
                </div>

                {/* ── PERFORMANCE SUMMARY ── */}
                {periodStats && (() => {
                  const stats = periodView === 'today' ? periodStats.today : periodStats.week;
                  const eff = stats.sales > 0 ? Math.round((stats.collected / stats.sales) * 100) : 0;
                  const fmt = (v) => v >= 100000 ? (v / 100000).toFixed(1) + 'L' : v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v.toString();
                  return (
                    <div style={{ marginBottom: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>📊 My Performance</span>
                        <div style={{ display: 'flex', border: '1px solid #e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
                          <button type="button" onClick={() => setPeriodView('today')} style={{ padding: '5px 14px', fontSize: '12px', fontWeight: 'bold', border: 'none', cursor: 'pointer', backgroundColor: periodView === 'today' ? '#0f172a' : '#f8fafc', color: periodView === 'today' ? '#ffffff' : '#475569' }}>Today</button>
                          <button type="button" onClick={() => setPeriodView('week')} style={{ padding: '5px 14px', fontSize: '12px', fontWeight: 'bold', border: 'none', cursor: 'pointer', backgroundColor: periodView === 'week' ? '#0f172a' : '#f8fafc', color: periodView === 'week' ? '#ffffff' : '#475569', borderLeft: '1px solid #e2e8f0' }}>This Week</button>
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                        <div style={{ backgroundColor: '#eff6ff', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                          <p style={{ margin: '0 0 3px', fontSize: '10px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Bills</p>
                          <p style={{ margin: '0', fontSize: '22px', fontWeight: 'bold', color: '#2563eb' }}>{stats.bills}</p>
                        </div>
                        <div style={{ backgroundColor: '#eff6ff', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                          <p style={{ margin: '0 0 3px', fontSize: '10px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Sales</p>
                          <p style={{ margin: '0', fontSize: '18px', fontWeight: 'bold', color: '#0f172a' }}>₹{fmt(stats.sales)}</p>
                        </div>
                        <div style={{ backgroundColor: '#f0fdf4', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                          <p style={{ margin: '0 0 3px', fontSize: '10px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Collected</p>
                          <p style={{ margin: '0', fontSize: '18px', fontWeight: 'bold', color: '#16a34a' }}>₹{fmt(stats.collected)}</p>
                        </div>
                        <div style={{ backgroundColor: eff >= 80 ? '#f0fdf4' : '#fefce8', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                          <p style={{ margin: '0 0 3px', fontSize: '10px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Efficiency</p>
                          <p style={{ margin: '0', fontSize: '22px', fontWeight: 'bold', color: eff >= 80 ? '#16a34a' : '#d97706' }}>{eff}%</p>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* ── TODAY'S CHECK-INS STRIP ── */}
                {todayCheckIns.length > 0 && (
                  <div style={{ marginBottom: '16px', padding: '12px 14px', backgroundColor: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                    <p style={{ margin: '0 0 8px', fontSize: '12px', fontWeight: 'bold', color: '#15803d' }}>📍 Today's Check-ins ({todayCheckIns.length})</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {todayCheckIns.map(c => (
                        <span key={c.id} style={{ fontSize: '11px', padding: '3px 10px', borderRadius: '20px', backgroundColor: c.outcome === 'visited' ? '#dcfce7' : c.outcome === 'closed' ? '#fee2e2' : '#fef9c3', color: c.outcome === 'visited' ? '#15803d' : c.outcome === 'closed' ? '#dc2626' : '#854d0e', fontWeight: '500' }}>
                          {c.outcome === 'visited' ? '✅' : c.outcome === 'closed' ? '🔒' : '🚫'} {c.shop_name} · {new Date(c.visited_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── MY ROUTE ── */}
                <div style={{ marginBottom: '16px' }}>
                  <button type="button" onClick={myRoute.length > 0 ? () => setShowMyRoute(!showMyRoute) : generateMyRoute} disabled={isLoadingRoute}
                    style={{ width: '100%', padding: '11px', backgroundColor: isLoadingRoute ? '#94a3b8' : '#7c3aed', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: isLoadingRoute ? 'not-allowed' : 'pointer' }}>
                    {isLoadingRoute ? '📡 Getting location...' : myRoute.length > 0 ? (showMyRoute ? '🗺️ Hide My Route' : `🗺️ Show My Route (${myRoute.length} stops)`) : '🗺️ Generate My Route'}
                  </button>
                  {showMyRoute && myRoute.length > 0 && (
                    <MyRoutePanel
            myRoute={myRoute}
            myRouteDist={myRouteDist}
          />
                  )}
                </div>

                {/* ── TODAY'S BEAT ── */}
                {todaysBeat.length > 0 && (
                  <div style={{ marginBottom: '20px', padding: '16px', backgroundColor: '#f0fdf4', border: '1px solid #86efac', borderRadius: '10px' }}>
                    <p style={{ margin: '0 0 10px', fontWeight: 'bold', fontSize: '14px', color: '#15803d' }}>
                      📅 Today's Beat — {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date().getDay()]} ({todaysBeat.length} shop{todaysBeat.length > 1 ? 's' : ''})
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {todaysBeat.map(shop => (
                        <div key={shop.id} style={{ backgroundColor: '#ffffff', borderRadius: '8px', padding: '10px 14px', border: '1px solid #bbf7d0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <p style={{ margin: '0 0 2px', fontWeight: '600', fontSize: '14px', color: '#0f172a' }}>{shop.name}</p>
                            {shop.address && <p style={{ margin: '0 0 2px', fontSize: '12px', color: '#64748b' }}>{shop.address}</p>}
                            {shop.phone_number && <p style={{ margin: '0', fontSize: '12px', color: '#64748b' }}>📞 {shop.phone_number}</p>}
                          </div>
                          <div style={{ display: 'flex', gap: '6px', marginLeft: '10px', flexShrink: 0 }}>
                            {shop.phone_number && (() => { const link = waLink(shop.phone_number, `Hi, we'll be visiting your shop today. – ${ownerCompanyName}`); return link ? <a href={link} target="_blank" rel="noopener noreferrer" style={{ padding: '6px 10px', backgroundColor: '#25d366', color: '#ffffff', textDecoration: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold' }}>📱</a> : null; })()}
                            {shop.latitude && shop.longitude
                              ? <a href={`https://www.google.com/maps?q=${shop.latitude},${shop.longitude}`} target="_blank" rel="noopener noreferrer"
                                  style={{ padding: '6px 12px', backgroundColor: '#16a34a', color: '#ffffff', textDecoration: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold' }}>📍 Maps</a>
                              : <span style={{ fontSize: '12px', color: '#94a3b8' }}>No GPS</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px' }}>Search Shop Name</label>
                  <div style={{ position: 'relative' }}>
                    <input type="text" placeholder="Type shop name..." value={shopSearchText}
                      onChange={(e) => { setShopSearchText(e.target.value); if (!e.target.value) { setSelectedDeliveryShop(null); setPendingBills([]); setMatchedOrder(null); } }}
                      style={{ width: '100%', padding: '14px', borderRadius: '8px', border: '2px solid #cbd5e1', fontSize: '15px', backgroundColor: '#ffffff', color: '#0f172a', boxSizing: 'border-box' }} />
                    {shopSearchResults.length > 0 && (
                      <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 16px rgba(0,0,0,0.1)', zIndex: 100, marginTop: '4px' }}>
                        {shopSearchResults.map((shop) => (
                          <div key={shop.id} onClick={() => handleDeliveryShopSelect(shop)}
                            style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', fontSize: '15px' }}
                            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f8fafc'}
                            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#ffffff'}>
                            🏪 {shop.name}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {selectedDeliveryShop && (
                  <ShopCheckInPanel
            checkInNote={checkInNote}
            checkInOutcome={checkInOutcome}
            handleCheckIn={handleCheckIn}
            isCheckingIn={isCheckingIn}
            isLoadingBills={isLoadingBills}
            isOfflineBillsView={isOfflineBillsView}
            matchedOrder={matchedOrder}
            outboxItems={outboxItems}
            ownerCompanyName={ownerCompanyName}
            pendingBills={pendingBills}
            selectedDeliveryShop={selectedDeliveryShop}
            setAmountReceived={setAmountReceived}
            setCheckInNote={setCheckInNote}
            setCheckInOutcome={setCheckInOutcome}
            setMatchedOrder={setMatchedOrder}
            setPendingBills={setPendingBills}
            setSelectedDeliveryShop={setSelectedDeliveryShop}
            setShopSearchText={setShopSearchText}
            setShopStatement={setShopStatement}
            setShowShopStatement={setShowShopStatement}
            setTodayCheckIns={setTodayCheckIns}
            shopStatement={shopStatement}
            showShopStatement={showShopStatement}
            todayCheckIns={todayCheckIns}
            waLink={waLink}
          />
                )}

                {/* ── RECENT DELIVERIES — RETURN / DAMAGE ── */}
                {selectedDeliveryShop && deliveredBills.length > 0 && (
                  <DeliveredBillsPanel
            deliveredBills={deliveredBills}
            handleOpenReturnForm={handleOpenReturnForm}
            handleSubmitReturn={handleSubmitReturn}
            isSubmittingReturn={isSubmittingReturn}
            returnFormBill={returnFormBill}
            returnItems={returnItems}
            returnReason={returnReason}
            returnType={returnType}
            setReturnFormBill={setReturnFormBill}
            setReturnItems={setReturnItems}
            setReturnReason={setReturnReason}
            setReturnType={setReturnType}
          />
                )}

                {matchedOrder && (
                  <MatchedOrderPanel
            amountReceived={amountReceived}
            handleConfirmDelivery={handleConfirmDelivery}
            isProcessingDelivery={isProcessingDelivery}
            matchedOrder={matchedOrder}
            ownerUpiId={ownerUpiId}
            paymentMode={paymentMode}
            setAmountReceived={setAmountReceived}
            setMatchedOrder={setMatchedOrder}
            setPaymentMode={setPaymentMode}
            setShowUpiQr={setShowUpiQr}
          />
                )}

                {/* ── WHATSAPP RECEIPT ── */}
                {lastPayment && (() => {
                  const isFullyPaid = lastPayment.remaining <= 0;
                  const msg = isFullyPaid
                    ? `Hi, bill ${lastPayment.billNumber} of ₹${lastPayment.total.toLocaleString('en-IN')} is fully settled. Thank you for your payment! – ${ownerCompanyName}`
                    : `Hi, received ₹${lastPayment.collected.toLocaleString('en-IN')} against bill ${lastPayment.billNumber}. Outstanding balance: ₹${lastPayment.remaining.toLocaleString('en-IN')}. Thank you! – ${ownerCompanyName}`;
                  const link = waLink(lastPayment.shopPhone, msg);
                  return (
                    <div style={{ marginTop: '10px', padding: '14px 16px', backgroundColor: '#f0fdf4', borderRadius: '10px', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                      <div>
                        <p style={{ margin: '0 0 2px', fontWeight: 'bold', fontSize: '13px', color: '#15803d' }}>✅ Payment recorded</p>
                        <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>{isFullyPaid ? 'Bill fully settled' : `₹${lastPayment.remaining.toLocaleString('en-IN')} still outstanding`}</p>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {link && (
                          <a href={link} target="_blank" rel="noopener noreferrer"
                            style={{ display: 'inline-block', padding: '10px 16px', backgroundColor: '#25d366', color: '#ffffff', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', textDecoration: 'none' }}>
                            📱 Send Receipt
                          </a>
                        )}
                        <button type="button" onClick={() => setLastPayment(null)}
                          style={{ padding: '10px 14px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>✕</button>
                      </div>
                    </div>
                  );
                })()}
              </div>
  );
}
