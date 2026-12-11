import { notify } from '../../../lib/dialogs';

export default function HistoryTab({
  deliveryForm,
  exportLedgerExcel,
  exportLedgerPdf,
  fetchAndPrintInvoice,
  filteredLedger,
  handleFinalizeDelivery,
  handleLogPayment,
  historyOrders,
  isUpdating,
  ledgerAgentFilter,
  ledgerSearch,
  ledgerStatusFilter,
  loadBillPayments,
  logPaymentForm,
  setDeliveryForm,
  setEmailModal,
  setEmailRecipient,
  setLedgerAgentFilter,
  setLedgerSearch,
  setLedgerStatusFilter,
  setLogPaymentForm,
  waLink,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {/* ── STATUS PILL FILTER BAR ── */}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {[
                        { key: 'all', label: 'All' },
                        { key: 'enroute', label: 'En Route' },
                        { key: 'credit', label: 'Delivered' },
                        { key: 'settled', label: 'Collected' },
                      ].map(f => (
                        <button key={f.key} onClick={() => setLedgerStatusFilter(f.key)}
                          style={{
                            padding: '6px 16px', borderRadius: '999px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer',
                            border: '1.5px solid ' + (ledgerStatusFilter === f.key ? '#2563eb' : '#e2e8f0'),
                            backgroundColor: ledgerStatusFilter === f.key ? '#2563eb' : '#ffffff',
                            color: ledgerStatusFilter === f.key ? '#ffffff' : '#475569',
                          }}>
                          {f.label}
                        </button>
                      ))}
                    </div>
                    {/* ── SEARCH + FILTER BAR ── */}
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', flex: 1 }}>
                        <input
                          type="text"
                          placeholder="Search bill no, shop or agent…"
                          value={ledgerSearch}
                          onChange={e => setLedgerSearch(e.target.value)}
                          style={{ padding: '8px 14px', border: '1.5px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', minWidth: '220px', flex: 1 }}
                        />
                        <select value={ledgerAgentFilter} onChange={e => setLedgerAgentFilter(e.target.value)}
                          style={{ padding: '8px 12px', border: '1.5px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', backgroundColor: '#ffffff', cursor: 'pointer' }}>
                          <option value="all">All Agents</option>
                          {[...new Set(historyOrders.map(o => o.employee_name).filter(Boolean))].sort().map(name => (
                            <option key={name} value={name}>{name}</option>
                          ))}
                        </select>
                        {(ledgerSearch || ledgerStatusFilter !== 'all' || ledgerAgentFilter !== 'all') && (
                          <button onClick={() => { setLedgerSearch(''); setLedgerStatusFilter('all'); setLedgerAgentFilter('all'); }}
                            style={{ padding: '8px 12px', background: 'none', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '13px', color: '#64748b', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                            ✕ Clear
                          </button>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexShrink: 0 }}>
                        {filteredLedger.length !== historyOrders.length && (
                          <span style={{ fontSize: '13px', color: '#64748b', whiteSpace: 'nowrap' }}>
                            {filteredLedger.length} of {historyOrders.length}
                          </span>
                        )}
                        <button onClick={exportLedgerExcel}
                          style={{ padding: '8px 16px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                          ⬇ Excel
                        </button>
                        <button onClick={exportLedgerPdf}
                          style={{ padding: '8px 16px', backgroundColor: '#0f172a', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                          🖨 PDF
                        </button>
                      </div>
                    </div>
                  <div style={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
                    <table style={{ width: '100%', minWidth: '700px', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead><tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ padding: '16px', color: '#475569' }}>Bill No</th>
                        <th style={{ padding: '16px', color: '#475569' }}>Shop</th>
                        <th style={{ padding: '16px', color: '#475569' }}>Value</th>
                        <th style={{ padding: '16px', color: '#475569' }}>Collected</th>
                        <th style={{ padding: '16px', color: '#475569' }}>Mode</th>
                        <th style={{ padding: '16px', color: '#475569' }}>Pending</th>
                        <th style={{ padding: '16px', color: '#475569' }}>Status</th>
                        <th style={{ padding: '16px', color: '#475569' }}>Actions</th>
                      </tr></thead>
                      <tbody>{filteredLedger.length === 0 ? (
                        <tr><td colSpan={8} style={{ padding: '32px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' }}>
                          No bills match your search.
                        </td></tr>
                      ) : filteredLedger.map((order) => {
                        let badgeLabel = '🚚 En Route', bgStyle = '#fef9c3', textStyle = '#854d0e';
                        if (order.status === 'delivered') {
                          if (parseFloat(order.pending_amount) <= 0) { badgeLabel = '✓ Settled'; bgStyle = '#dcfce7'; textStyle = '#15803d'; }
                          else { badgeLabel = '⚠️ Credit'; bgStyle = '#fee2e2'; textStyle = '#991b1b'; }
                        }
                        return (
                          <tr key={order.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '16px', fontWeight: 'bold' }}>
                              <button onClick={() => loadBillPayments(order)} style={{ background: 'none', border: 'none', padding: '0', color: '#2563eb', fontWeight: 'bold', fontSize: 'inherit', cursor: 'pointer', textDecoration: 'underline' }}>{order.bill_number}</button>
                            </td>
                            <td style={{ padding: '16px' }}>
                              <span style={{ display: 'block', fontWeight: '500' }}>{order.shops?.name}</span>
                            </td>
                            <td style={{ padding: '16px', fontWeight: '600' }}>₹{parseFloat(order.bill_amount || 0).toLocaleString('en-IN')}</td>
                            <td style={{ padding: '16px', color: '#16a34a', fontWeight: '600' }}>
                              {order.status === 'approved' ? <span style={{ color: '#94a3b8' }}>—</span> : `₹${parseFloat(order.amount_received || 0).toLocaleString('en-IN')}`}
                            </td>
                            <td style={{ padding: '16px' }}>
                              <span style={{ backgroundColor: '#f1f5f9', padding: '4px 8px', borderRadius: '4px', fontSize: '13px' }}>
                                {order.status === 'approved' ? '⏳ En Route' : `💳 ${order.payment_mode || 'Cash'}`}
                              </span>
                            </td>
                            <td style={{ padding: '16px', fontWeight: '600', color: '#dc2626' }}>
                              {order.status === 'approved'
                                ? `₹${parseFloat(order.bill_amount || 0).toLocaleString('en-IN')}`
                                : `₹${parseFloat(order.pending_amount || 0).toLocaleString('en-IN')}`}
                            </td>
                            <td style={{ padding: '16px' }}><span style={{ padding: '4px 12px', borderRadius: '50px', fontSize: '12px', fontWeight: 'bold', backgroundColor: bgStyle, color: textStyle }}>{badgeLabel}</span></td>
                            <td style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <button onClick={() => fetchAndPrintInvoice(order)} style={{ padding: '6px 12px', backgroundColor: '#0f172a', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>📥 Print Bill</button>
                                {order.status === 'delivered' && parseFloat(order.pending_amount) > 0 && (
                                  <button onClick={() => setLogPaymentForm({ orderId: order.id, amount: '', mode: 'Cash' })} style={{ padding: '6px 12px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>💳 Log Payment</button>
                                )}
                              </div>
                              {logPaymentForm?.orderId === order.id && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '10px', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '6px', minWidth: '180px' }}>
                                  <div style={{ fontSize: '12px', color: '#1e40af', fontWeight: '600' }}>Log Payment — {order.bill_number}</div>
                                  <input
                                    type="number" min="0.01" step="0.01"
                                    placeholder="Amount"
                                    value={logPaymentForm.amount}
                                    onChange={e => setLogPaymentForm({ ...logPaymentForm, amount: e.target.value })}
                                    style={{ padding: '6px 8px', border: '1px solid #bfdbfe', borderRadius: '4px', fontSize: '13px' }}
                                  />
                                  <select
                                    value={logPaymentForm.mode}
                                    onChange={e => setLogPaymentForm({ ...logPaymentForm, mode: e.target.value })}
                                    style={{ padding: '6px 8px', border: '1px solid #bfdbfe', borderRadius: '4px', fontSize: '13px' }}>
                                    <option value="Cash">💵 Cash</option>
                                    <option value="UPI">📱 UPI</option>
                                    <option value="Cheque">🏢 Cheque</option>
                                  </select>
                                  <div style={{ display: 'flex', gap: '6px' }}>
                                    <button
                                      onClick={handleLogPayment}
                                      disabled={isUpdating}
                                      style={{ flex: 1, padding: '6px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>
                                      ✓ Confirm
                                    </button>
                                    <button
                                      onClick={() => setLogPaymentForm(null)}
                                      style={{ padding: '6px 10px', backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>
                                      ✕
                                    </button>
                                  </div>
                                </div>
                              )}
                              <button onClick={() => { setEmailModal({ orderId: order.id, billNumber: order.bill_number, shopName: order.shops?.name }); setEmailRecipient(''); }} style={{ padding: '6px 12px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>📧 Email</button>
                              {order.status === 'delivered' && parseFloat(order.pending_amount) > 0 && (() => {
                                const link = waLink(order.shops?.phone_number, `Hi ${order.shops?.name}, a friendly reminder for your outstanding balance of ₹${parseFloat(order.pending_amount || 0).toLocaleString('en-IN')} on bill ${order.bill_number}. Please arrange payment at your convenience. – EasyTrack`);
                                return link ? <a href={link} target="_blank" rel="noopener noreferrer" style={{ padding: '6px 12px', backgroundColor: '#25d366', color: '#fff', textDecoration: 'none', borderRadius: '4px', fontWeight: 'bold', fontSize: '12px', textAlign: 'center' }}>📱 Remind</a> : null;
                              })()}
                              {order.status === 'approved' && (
                                deliveryForm?.orderId === order.id ? (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '10px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', minWidth: '180px' }}>
                                    <div style={{ fontSize: '12px', color: '#475569', fontWeight: '600' }}>Log Delivery — {order.bill_number}</div>
                                    <input
                                      type="number" min="0" step="0.01"
                                      placeholder={`Amount (max ₹${order.bill_amount})`}
                                      value={deliveryForm.amount}
                                      onChange={e => setDeliveryForm({ ...deliveryForm, amount: e.target.value })}
                                      style={{ padding: '6px 8px', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '13px' }}
                                    />
                                    <select
                                      value={deliveryForm.mode}
                                      onChange={e => setDeliveryForm({ ...deliveryForm, mode: e.target.value })}
                                      style={{ padding: '6px 8px', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '13px' }}>
                                      <option value="Cash">💵 Cash</option>
                                      <option value="UPI">📱 UPI</option>
                                      <option value="Cheque">🏢 Cheque</option>
                                    </select>
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                      <button
                                        onClick={() => {
                                          const amt = parseFloat(deliveryForm.amount);
                                          if (isNaN(amt) || amt < 0) return notify('Enter a valid amount.');
                                          handleFinalizeDelivery(order.id, parseFloat(order.bill_amount), amt, deliveryForm.mode);
                                          setDeliveryForm(null);
                                        }}
                                        style={{ flex: 1, padding: '6px', backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>
                                        ✓ Confirm
                                      </button>
                                      <button
                                        onClick={() => setDeliveryForm(null)}
                                        style={{ padding: '6px 10px', backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>
                                        ✕
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <button onClick={() => setDeliveryForm({ orderId: order.id, amount: order.bill_amount, mode: 'Cash' })} style={{ padding: '6px 12px', backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>🚚 Log Delivery</button>
                                )
                              )}
                            </td>
                          </tr>
                        );
                      })}</tbody>
                    </table>
                  </div>
                  </div>
  );
}
