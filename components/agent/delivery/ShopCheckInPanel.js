export default function ShopCheckInPanel({
  checkInNote,
  checkInOutcome,
  handleCheckIn,
  isCheckingIn,
  isLoadingBills,
  isOfflineBillsView,
  matchedOrder,
  outboxItems,
  ownerCompanyName,
  pendingBills,
  selectedDeliveryShop,
  setAmountReceived,
  setCheckInNote,
  setCheckInOutcome,
  setMatchedOrder,
  setPendingBills,
  setSelectedDeliveryShop,
  setShopSearchText,
  setShopStatement,
  setShowShopStatement,
  setTodayCheckIns,
  shopStatement,
  showShopStatement,
  todayCheckIns,
  waLink,
}) {
  return (
    <div style={{ marginBottom: '20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', padding: '10px 14px', backgroundColor: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                          <span style={{ fontSize: '18px' }}>🏪</span>
                          <div>
                            <p style={{ margin: '0', fontWeight: 'bold', fontSize: '15px', color: '#166534' }}>{selectedDeliveryShop.name}</p>
                            <p style={{ margin: '0', fontSize: '12px', color: '#64748b' }}>Select a pending bill below</p>
                          </div>
                          <button onClick={() => { setSelectedDeliveryShop(null); setShopSearchText(''); setPendingBills([]); setMatchedOrder(null); setShopStatement([]); setShowShopStatement(false); }}
                            style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#94a3b8', fontSize: '18px', cursor: 'pointer' }}>✕</button>
                        </div>

                        {/* ── CHECK-IN CARD ── */}
                        {(() => {
                          const existing = todayCheckIns.find(c => c.shop_id === selectedDeliveryShop.id);
                          if (existing) {
                            return (
                              <div style={{ marginBottom: '12px', padding: '10px 14px', backgroundColor: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ fontSize: '18px' }}>📍</span>
                                <div style={{ flex: 1 }}>
                                  <p style={{ margin: '0', fontSize: '13px', fontWeight: 'bold', color: '#15803d' }}>Checked in today</p>
                                  <p style={{ margin: '0', fontSize: '11px', color: '#64748b' }}>{existing.outcome} · {new Date(existing.visited_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}{existing.note ? ` · ${existing.note}` : ''}</p>
                                </div>
                                <button type="button" onClick={() => { setCheckInOutcome('visited'); setCheckInNote(''); setTodayCheckIns(prev => prev.filter(c => c.id !== existing.id)); }}
                                  style={{ fontSize: '11px', padding: '4px 10px', border: '1px solid #bbf7d0', borderRadius: '6px', background: '#ffffff', color: '#64748b', cursor: 'pointer' }}>Update</button>
                              </div>
                            );
                          }
                          return (
                            <div style={{ marginBottom: '12px', padding: '14px', backgroundColor: '#fafafa', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                              <p style={{ margin: '0 0 8px', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>📍 Check In at this shop</p>
                              <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                                {[['visited','✅ Visited','#16a34a','#f0fdf4','#bbf7d0'],['no_answer','🚫 No Answer','#d97706','#fefce8','#fde68a'],['closed','🔒 Closed','#dc2626','#fef2f2','#fecaca']].map(([val,label,col,bg,border]) => (
                                  <button key={val} type="button" onClick={() => setCheckInOutcome(val)}
                                    style={{ flex: 1, padding: '8px 4px', borderRadius: '6px', border: `2px solid ${checkInOutcome === val ? col : '#e2e8f0'}`, backgroundColor: checkInOutcome === val ? bg : '#ffffff', color: checkInOutcome === val ? col : '#64748b', fontWeight: 'bold', fontSize: '11px', cursor: 'pointer' }}>
                                    {label}
                                  </button>
                                ))}
                              </div>
                              <div style={{ display: 'flex', gap: '8px' }}>
                                <input type="text" placeholder="Note (optional)" value={checkInNote} onChange={e => setCheckInNote(e.target.value)}
                                  style={{ flex: 1, padding: '8px 10px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '13px', color: '#0f172a' }} />
                                <button type="button" onClick={handleCheckIn} disabled={isCheckingIn}
                                  style={{ padding: '8px 16px', backgroundColor: isCheckingIn ? '#94a3b8' : '#2563eb', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: isCheckingIn ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap' }}>
                                  {isCheckingIn ? '...' : '📍 Check In'}
                                </button>
                              </div>
                            </div>
                          );
                        })()}

                        {/* ── SHOP STATEMENT ── */}
                        {shopStatement.length > 0 && (() => {
                          const totalOutstanding = shopStatement.reduce((s, t) => {
                            if (t.status === 'delivered') return s + parseFloat(t.pending_amount || 0);
                            if (t.status === 'approved' || t.status === 'draft') return s + parseFloat(t.bill_amount || 0);
                            return s;
                          }, 0);
                          return (
                            <div style={{ marginBottom: '12px' }}>
                              <button type="button" onClick={() => setShowShopStatement(v => !v)}
                                style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: totalOutstanding > 0 ? '#fef9c3' : '#f0fdf4', border: `1px solid ${totalOutstanding > 0 ? '#fde68a' : '#bbf7d0'}`, borderRadius: showShopStatement ? '8px 8px 0 0' : '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px', color: '#0f172a' }}>
                                <span>📊 Shop Statement ({shopStatement.length} bills)</span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  {totalOutstanding > 0 && <span style={{ color: '#dc2626', fontWeight: 'bold' }}>₹{totalOutstanding.toLocaleString('en-IN')} due</span>}
                                  <span style={{ color: '#94a3b8' }}>{showShopStatement ? '▲' : '▼'}</span>
                                </span>
                              </button>
                              {showShopStatement && (
                                <div style={{ border: '1px solid #e2e8f0', borderTop: 'none', borderRadius: '0 0 8px 8px', overflow: 'hidden' }}>
                                  {totalOutstanding > 0 && (
                                    <div style={{ padding: '10px 14px', backgroundColor: '#fef2f2', borderBottom: '1px solid #fecaca', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                      <span style={{ fontSize: '13px', color: '#dc2626', fontWeight: 'bold' }}>Total Outstanding</span>
                                      <span style={{ fontSize: '16px', color: '#dc2626', fontWeight: 'bold' }}>₹{totalOutstanding.toLocaleString('en-IN')}</span>
                                    </div>
                                  )}
                                  {shopStatement.map((t, i) => {
                                    const isSettled = t.status === 'delivered' && parseFloat(t.pending_amount || 0) === 0;
                                    const isPending = t.status === 'approved' || t.status === 'draft';
                                    const balance = isPending ? parseFloat(t.bill_amount) : parseFloat(t.pending_amount || 0);
                                    return (
                                      <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: i % 2 === 0 ? '#ffffff' : '#f8fafc', borderBottom: '1px solid #f1f5f9', gap: '8px' }}>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                          <p style={{ margin: '0 0 2px', fontWeight: 'bold', fontSize: '13px' }}>{t.bill_number}</p>
                                          <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8' }}>{new Date(t.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} · ₹{parseFloat(t.bill_amount).toLocaleString('en-IN')}</p>
                                        </div>
                                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                          {isPending ? (
                                            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#d97706', backgroundColor: '#fef9c3', padding: '2px 8px', borderRadius: '10px' }}>⏳ Pending</span>
                                          ) : isSettled ? (
                                            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#16a34a', backgroundColor: '#dcfce7', padding: '2px 8px', borderRadius: '10px' }}>✅ Settled</span>
                                          ) : (
                                            <div>
                                              <p style={{ margin: '0 0 2px', fontSize: '12px', color: '#dc2626', fontWeight: 'bold' }}>₹{balance.toLocaleString('en-IN')} due</p>
                                              <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8' }}>of ₹{parseFloat(t.bill_amount).toLocaleString('en-IN')}</p>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        {isLoadingBills ? (
                          <p style={{ textAlign: 'center', color: '#64748b', padding: '20px' }}>Loading bills...</p>
                        ) : pendingBills.length === 0 ? (
                          <div style={{ padding: '20px', textAlign: 'center', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                            <p style={{ margin: '0', color: '#64748b', fontSize: '14px' }}>✅ No pending bills for this shop</p>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {isOfflineBillsView && (
                              <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#92400e', backgroundColor: '#fef9c3', border: '1px solid #fde68a', borderRadius: '6px', padding: '8px 10px' }}>
                                ⚠️ Offline — showing cached bills, may not reflect the very latest activity.
                              </p>
                            )}
                            <p style={{ margin: '0 0 4px', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>{pendingBills.length} pending bill{pendingBills.length > 1 ? 's' : ''}:</p>
                            {pendingBills.map((bill) => {
                              const isCredit = bill.status === 'delivered';
                              const isSelected = matchedOrder?.id === bill.id;
                              const isQueued = outboxItems.some(o => o.transactionId === bill.id);
                              return (
                                <div key={bill.id} onClick={() => { setMatchedOrder({ ...bill, shops: selectedDeliveryShop }); setAmountReceived(''); }}
                                  style={{ padding: '14px 16px', borderRadius: '8px', cursor: 'pointer', border: isSelected ? '2px solid #16a34a' : isCredit ? '1px solid #fca5a5' : '1px solid #e2e8f0', backgroundColor: isSelected ? '#f0fdf4' : isCredit ? '#fff5f5' : '#ffffff' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                        <p style={{ margin: '0', fontWeight: 'bold', fontSize: '14px' }}>{bill.bill_number}</p>
                                        {isCredit && (
                                          <span style={{ fontSize: '10px', backgroundColor: '#fee2e2', color: '#dc2626', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold', letterSpacing: '0.3px' }}>CREDIT</span>
                                        )}
                                        {isQueued && (
                                          <span style={{ fontSize: '10px', backgroundColor: '#fef9c3', color: '#854d0e', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold', letterSpacing: '0.3px' }}>⏳ QUEUED OFFLINE</span>
                                        )}
                                      </div>
                                      <p style={{ margin: '0', fontSize: '12px', color: '#64748b' }}>
                                        Total: ₹{parseFloat(bill.bill_amount).toLocaleString('en-IN')}
                                        {isCredit && parseFloat(bill.amount_received || 0) > 0 && ` · Paid: ₹${parseFloat(bill.amount_received).toLocaleString('en-IN')}`}
                                      </p>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                      <p style={{ margin: '0', fontWeight: 'bold', fontSize: '16px', color: '#dc2626' }}>₹{parseFloat(bill.pending_amount).toLocaleString('en-IN')}</p>
                                      <p style={{ margin: '0', fontSize: '11px', color: '#94a3b8' }}>{isCredit ? 'balance due' : 'pending'}</p>
                                      {isCredit && (() => {
                                        const link = waLink(selectedDeliveryShop?.phone_number, `Hi, this is a reminder for your outstanding balance of ₹${parseFloat(bill.pending_amount).toLocaleString('en-IN')} on bill ${bill.bill_number} (Total: ₹${parseFloat(bill.bill_amount).toLocaleString('en-IN')}). Please arrange payment. – ${ownerCompanyName}`);
                                        return link ? (
                                          <a href={link} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}
                                            style={{ display: 'inline-block', marginTop: '4px', fontSize: '11px', color: '#25d366', fontWeight: 'bold', textDecoration: 'none' }}>
                                            📱 Remind
                                          </a>
                                        ) : null;
                                      })()}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
  );
}
