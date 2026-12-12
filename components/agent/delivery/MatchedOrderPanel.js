export default function MatchedOrderPanel({
  amountReceived,
  handleConfirmDelivery,
  isProcessingDelivery,
  matchedOrder,
  ownerUpiId,
  paymentMode,
  setAmountReceived,
  setMatchedOrder,
  setPaymentMode,
  setShowUpiQr,
}) {
  return (
    <form onSubmit={handleConfirmDelivery} style={{ padding: '20px', border: '2px solid #16a34a', borderRadius: '10px', backgroundColor: '#f0fdf4', marginTop: '10px' }}>
                        <h3 style={{ margin: '0 0 12px', color: '#166534', fontSize: '18px' }}>
                          {matchedOrder.status === 'delivered' ? '💰 Collect Balance' : '📦 Collect Payment'}
                        </h3>
                        {matchedOrder.status === 'delivered' && (
                          <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px', padding: '8px 12px', marginBottom: '14px', fontSize: '12px', color: '#b91c1c', fontWeight: '500' }}>
                            ⚠️ Outstanding credit balance from a previous delivery
                          </div>
                        )}
                        <div style={{ marginBottom: '15px', fontSize: '15px', color: '#1e293b' }}>
                          <p style={{ margin: '0 0 4px' }}><strong>Bill:</strong> {matchedOrder.bill_number}</p>
                          <p style={{ margin: '0 0 4px' }}><strong>Total:</strong> ₹{parseFloat(matchedOrder.bill_amount).toLocaleString('en-IN')}</p>
                          {matchedOrder.status === 'delivered' && parseFloat(matchedOrder.amount_received || 0) > 0 && (
                            <p style={{ margin: '0 0 4px', color: '#16a34a' }}><strong>Collected so far:</strong> ₹{parseFloat(matchedOrder.amount_received).toLocaleString('en-IN')}</p>
                          )}
                          <p style={{ margin: '0' }}><strong>Balance:</strong> <span style={{ color: '#dc2626', fontWeight: 'bold', fontSize: '18px' }}>₹{parseFloat(matchedOrder.pending_amount).toLocaleString('en-IN')}</span></p>
                        </div>
                        <hr style={{ border: '0', height: '1px', backgroundColor: '#bbf7d0', marginBottom: '16px' }} />
                        <div style={{ marginBottom: '15px' }}>
                          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px', color: '#14532d', fontSize: '14px' }} htmlFor="fld-agent-1">Amount Collected (₹)</label>
                          <input id="fld-agent-1" type="number" min="1" placeholder="Enter amount" value={amountReceived} onChange={(e) => setAmountReceived(e.target.value)}
                            style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #16a34a', fontSize: '16px', boxSizing: 'border-box', backgroundColor: '#ffffff', color: '#0f172a' }} />
                        </div>
                        <div style={{ marginBottom: '20px' }}>
                          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px', color: '#14532d', fontSize: '14px' }} htmlFor="fld-agent-2">Payment Mode</label>
                          <select id="fld-agent-2" value={paymentMode} onChange={(e) => { setPaymentMode(e.target.value); setShowUpiQr(false); }}
                            style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #16a34a', fontSize: '15px', backgroundColor: '#ffffff', color: '#0f172a' }}>
                            <option value="Cash">Cash</option>
                            <option value="UPI">UPI / GPay / PhonePe</option>
                            <option value="Cheque">Cheque</option>
                          </select>
                          {paymentMode === 'UPI' && ownerUpiId && parseFloat(amountReceived) > 0 && (
                            <button type="button" onClick={() => setShowUpiQr(true)}
                              style={{ width: '100%', marginTop: '10px', padding: '14px', backgroundColor: '#6d28d9', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer', letterSpacing: '0.3px' }}>
                              📲 Show QR Code — ₹{parseFloat(amountReceived).toLocaleString('en-IN')}
                            </button>
                          )}
                          {paymentMode === 'UPI' && !ownerUpiId && (
                            <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#f59e0b', fontWeight: '500' }}>⚠️ UPI ID not set — ask your owner to add it in Invoice Settings.</p>
                          )}
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button type="button" onClick={() => setMatchedOrder(null)}
                            style={{ flex: 1, padding: '14px', backgroundColor: '#ffffff', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>← Back</button>
                          <button type="submit" disabled={isProcessingDelivery}
                            style={{ flex: 2, padding: '14px', backgroundColor: '#16a34a', color: '#ffffff', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', opacity: isProcessingDelivery ? 0.7 : 1 }}>
                            {isProcessingDelivery ? 'Recording...' : matchedOrder.status === 'delivered' ? '✔ Record Collection' : '✔ Log Collection'}
                          </button>
                        </div>
                      </form>
  );
}
