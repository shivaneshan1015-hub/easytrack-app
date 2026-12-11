import Link from 'next/link';

export default function PendingTab({
  briefing,
  creditAlerts,
  handleNavClick,
  handleReviewClick,
  overdueRef,
  pendingOrders,
  profile,
  waLink,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                  {/* ── DAILY BRIEFING ── */}
                  {briefing && (
                    <div style={{ backgroundColor: '#0f172a', borderRadius: '12px', padding: '24px 28px', color: '#f8fafc' }}>
                      <p style={{ margin: '0 0 18px', fontSize: '16px', color: '#94a3b8' }}>
                        {briefing.greeting}, <strong style={{ color: '#f8fafc' }}>{profile?.full_name?.split(' ')[0] || 'there'}</strong> 👋
                      </p>
                      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: '120px', backgroundColor: '#1e293b', borderRadius: '8px', padding: '14px 16px' }}>
                          <p style={{ margin: '0 0 6px', fontSize: '11px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Dispatched</p>
                          <p style={{ margin: '0', fontSize: '26px', fontWeight: 'bold', color: '#38bdf8' }}>{briefing.dispatchedCount}</p>
                          <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#475569' }}>bills en route</p>
                        </div>
                        <div style={{ flex: 1, minWidth: '120px', backgroundColor: '#1e293b', borderRadius: '8px', padding: '14px 16px' }}>
                          <p style={{ margin: '0 0 6px', fontSize: '11px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Collected Today</p>
                          <p style={{ margin: '0', fontSize: '22px', fontWeight: 'bold', color: '#4ade80' }}>₹{briefing.collectedToday.toLocaleString('en-IN')}</p>
                          <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#475569' }}>cash & UPI in</p>
                        </div>
                        <div style={{ flex: 1, minWidth: '120px', backgroundColor: '#1e293b', borderRadius: '8px', padding: '14px 16px' }}>
                          <p style={{ margin: '0 0 6px', fontSize: '11px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Outstanding</p>
                          <p style={{ margin: '0', fontSize: '22px', fontWeight: 'bold', color: '#fca5a5' }}>₹{briefing.totalOutstanding.toLocaleString('en-IN')}</p>
                          <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#475569' }}>from {briefing.uniqueShops} shop{briefing.uniqueShops !== 1 ? 's' : ''}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── QUICK ACTIONS ── */}
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <Link href="/agent" style={{ padding: '10px 18px', backgroundColor: '#2563eb', color: '#fff', textDecoration: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px' }}>
                      ➕ New Order
                    </Link>
                    <button onClick={() => handleNavClick('history')} style={{ padding: '10px 18px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                      💵 Log Payment
                    </button>
                    <button onClick={() => overdueRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })} style={{ padding: '10px 18px', backgroundColor: '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                      🔴 View Overdue
                    </button>
                  </div>

                  {/* ── OVERDUE PANEL ── */}
                  {briefing && briefing.urgent.length > 0 && (
                    <div ref={overdueRef} style={{ backgroundColor: '#450a0a', border: '1px solid #7f1d1d', borderRadius: '8px', padding: '14px 16px' }}>
                      <p style={{ margin: '0 0 10px', fontSize: '12px', fontWeight: 'bold', color: '#fca5a5', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        🔴 Overdue 15+ days — needs follow-up
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {briefing.urgent.map((b, i) => (
                          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                            <span style={{ color: '#fecaca' }}>{b.shops?.name || 'Unknown Shop'}</span>
                            <span style={{ color: '#fca5a5', fontWeight: 'bold' }}>₹{parseFloat(b.pending_amount).toLocaleString('en-IN')}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ── CREDIT LIMIT ALERTS ── */}
                  {creditAlerts.length > 0 && (
                    <div style={{ backgroundColor: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '12px', padding: '20px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                        <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 'bold', color: '#9a3412' }}>⚠️ Credit Limit Alerts</h3>
                        <span style={{ backgroundColor: '#dc2626', color: '#fff', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 'bold', flexShrink: 0 }}>{creditAlerts.length}</span>
                        <span style={{ fontSize: '12px', color: '#92400e', marginLeft: 'auto' }}>Shops at or near their credit ceiling</span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {creditAlerts.map((shop, i) => {
                          const isOver = shop.pct >= 100;
                          return (
                            <div key={i} style={{ backgroundColor: '#ffffff', borderRadius: '8px', padding: '12px 16px', border: `1px solid ${isOver ? '#fca5a5' : '#fed7aa'}`, display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                              <div style={{ flex: 1, minWidth: '140px' }}>
                                <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#0f172a' }}>{shop.name}</span>
                                <span style={{ marginLeft: '8px', fontSize: '11px', fontWeight: 'bold', color: isOver ? '#dc2626' : '#d97706', backgroundColor: isOver ? '#fee2e2' : '#fef3c7', padding: '2px 8px', borderRadius: '10px' }}>
                                  {isOver ? '⛔ OVER LIMIT' : '⚠️ NEAR LIMIT'}
                                </span>
                              </div>
                              <span style={{ fontSize: '13px', color: '#475569', minWidth: '200px' }}>
                                ₹{shop.creditUsed.toLocaleString('en-IN')} used of ₹{shop.limit.toLocaleString('en-IN')}
                              </span>
                              <div style={{ flex: 1, minWidth: '120px' }}>
                                <div style={{ height: '6px', backgroundColor: '#e2e8f0', borderRadius: '3px', marginBottom: '2px' }}>
                                  <div style={{ height: '100%', width: `${Math.min(100, shop.pct)}%`, backgroundColor: isOver ? '#dc2626' : '#f59e0b', borderRadius: '3px' }} />
                                </div>
                                <span style={{ fontSize: '11px', color: isOver ? '#dc2626' : '#d97706', fontWeight: 'bold' }}>{Math.round(shop.pct)}% used</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {pendingOrders.length === 0 ? (
                    <div style={{ padding: '40px', textAlign: 'center', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <p style={{ margin: '0', color: '#64748b' }}>No pending orders.</p>
                    </div>
                  ) : (
                    <div style={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
                      <table style={{ width: '100%', minWidth: '480px', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead><tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                          <th style={{ padding: '16px', color: '#475569' }}>Bill Number</th>
                          <th style={{ padding: '16px', color: '#475569' }}>Shop</th>
                          <th style={{ padding: '16px', color: '#475569' }}>Agent</th>
                          <th style={{ padding: '16px', color: '#475569' }}>Amount</th>
                          <th style={{ padding: '16px', color: '#475569' }}>Actions</th>
                        </tr></thead>
                        <tbody>{pendingOrders.map((order) => (
                          <tr key={order.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '16px', fontWeight: 'bold' }}>{order.bill_number}</td>
                            <td style={{ padding: '16px', fontWeight: '500' }}>
                              {order.shops?.name}
                              {(() => { const a = creditAlerts.find(c => c.id === order.shops?.id); if (!a) return null; return <span style={{ marginLeft: '6px', fontSize: '10px', fontWeight: 'bold', color: a.pct >= 100 ? '#dc2626' : '#d97706', backgroundColor: a.pct >= 100 ? '#fee2e2' : '#fef3c7', padding: '1px 6px', borderRadius: '8px' }}>{a.pct >= 100 ? '⛔ OVER' : '⚠️ NEAR'}</span>; })()}
                            </td>
                            <td style={{ padding: '16px', color: '#475569' }}>{order.employee_name}</td>
                            <td style={{ padding: '16px', fontWeight: 'bold', color: '#16a34a' }}>₹{order.bill_amount}</td>
                            <td style={{ padding: '16px' }}>
                              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                <button onClick={() => handleReviewClick(order)} style={{ padding: '8px 14px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}>Review & Edit</button>
                                {(() => { const link = waLink(order.shops?.phone_number, `Hi ${order.shops?.name}, your order ${order.bill_number} of ₹${parseFloat(order.bill_amount).toLocaleString('en-IN')} has been received. We'll dispatch soon. – EasyTrack`); return link ? <a href={link} target="_blank" rel="noopener noreferrer" style={{ padding: '8px 12px', backgroundColor: '#25d366', color: '#fff', textDecoration: 'none', borderRadius: '4px', fontWeight: 'bold', fontSize: '13px' }}>📱</a> : null; })()}
                              </div>
                            </td>
                          </tr>
                        ))}</tbody>
                      </table>
                    </div>
                  )}
                  </div>
  );
}
