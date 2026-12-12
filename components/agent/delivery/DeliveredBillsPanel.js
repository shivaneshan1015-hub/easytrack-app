export default function DeliveredBillsPanel({
  deliveredBills,
  handleOpenReturnForm,
  handleSubmitReturn,
  isSubmittingReturn,
  returnFormBill,
  returnItems,
  returnReason,
  returnType,
  setReturnFormBill,
  setReturnItems,
  setReturnReason,
  setReturnType,
}) {
  return (
    <div style={{ marginBottom: '20px' }}>
                        <p style={{ margin: '0 0 8px', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Recent Deliveries:</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {deliveredBills.map((bill) => (
                            <div key={bill.id}>
                              <div style={{ padding: '12px 14px', borderRadius: '8px', border: returnFormBill?.id === bill.id ? '2px solid #f97316' : '1px solid #e2e8f0', backgroundColor: returnFormBill?.id === bill.id ? '#fff7ed' : '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                  <p style={{ margin: '0 0 2px', fontWeight: 'bold', fontSize: '13px' }}>{bill.bill_number}</p>
                                  <p style={{ margin: '0', fontSize: '12px', color: '#64748b' }}>₹{bill.bill_amount} · {new Date(bill.created_at).toLocaleDateString('en-IN')}</p>
                                </div>
                                <button type="button" onClick={() => handleOpenReturnForm(bill)}
                                  style={{ padding: '7px 14px', backgroundColor: returnFormBill?.id === bill.id ? '#f1f5f9' : '#fff7ed', color: returnFormBill?.id === bill.id ? '#64748b' : '#c2410c', border: `1px solid ${returnFormBill?.id === bill.id ? '#e2e8f0' : '#fed7aa'}`, borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>
                                  {returnFormBill?.id === bill.id ? '✕ Cancel' : '↩ Return/Damage'}
                                </button>
                              </div>

                              {returnFormBill?.id === bill.id && (
                                <div style={{ padding: '16px', border: '2px solid #f97316', borderRadius: '0 0 8px 8px', backgroundColor: '#fff7ed', marginTop: '-2px' }}>
                                  <h4 style={{ margin: '0 0 12px', color: '#c2410c', fontSize: '15px' }}>↩ Record Return / Damage</h4>

                                  {/* Type selector */}
                                  <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                                    {['return', 'damage'].map(t => (
                                      <button key={t} type="button" onClick={() => setReturnType(t)}
                                        style={{ flex: 1, padding: '10px', borderRadius: '8px', border: `2px solid ${returnType === t ? (t === 'return' ? '#16a34a' : '#dc2626') : '#e2e8f0'}`, backgroundColor: returnType === t ? (t === 'return' ? '#f0fdf4' : '#fef2f2') : '#ffffff', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', color: returnType === t ? (t === 'return' ? '#15803d' : '#dc2626') : '#475569' }}>
                                        {t === 'return' ? '↩ Return' : '⚠️ Damage'}
                                      </button>
                                    ))}
                                  </div>
                                  <p style={{ margin: '0 0 12px', fontSize: '12px', color: returnType === 'return' ? '#15803d' : '#dc2626', fontWeight: '500' }}>
                                    {returnType === 'return' ? '✅ Stock will be added back to inventory' : '⚠️ Stock will NOT be restored (goods are unusable)'}
                                  </p>

                                  {/* Items */}
                                  <p style={{ margin: '0 0 6px', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Select quantities to return:</p>
                                  {returnItems.map((item, idx) => (
                                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', backgroundColor: '#ffffff', borderRadius: '6px', marginBottom: '6px', border: item.returnQty > 0 ? '1px solid #f97316' : '1px solid #e2e8f0' }}>
                                      <div>
                                        <p style={{ margin: '0', fontSize: '14px', fontWeight: '500' }}>{item.products?.name}</p>
                                        <p style={{ margin: '0', fontSize: '12px', color: '#64748b' }}>Delivered: {item.quantity} · ₹{item.soldPrice} each</p>
                                      </div>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <span style={{ fontSize: '12px', color: '#64748b' }}>Qty:</span>
                                        <input type="number" min="0" max={item.quantity} value={item.returnQty}
                                          onChange={(e) => {
                                            const val = Math.min(parseInt(e.target.value) || 0, item.quantity);
                                            setReturnItems(prev => prev.map((it, i) => i === idx ? { ...it, returnQty: val } : it));
                                          }}
                                          style={{ width: '60px', padding: '6px', borderRadius: '4px', border: '1px solid #e2e8f0', textAlign: 'center', fontSize: '14px', backgroundColor: '#ffffff', color: '#0f172a' }} />
                                      </div>
                                    </div>
                                  ))}

                                  {/* Credit preview */}
                                  {returnItems.some(i => i.returnQty > 0) && (
                                    <div style={{ padding: '10px 12px', backgroundColor: '#ffffff', borderRadius: '6px', marginBottom: '12px', border: '1px solid #fed7aa', fontSize: '13px' }}>
                                      Credit amount: <strong>₹{returnItems.reduce((sum, item) => sum + parseFloat(item.soldPrice || 0) * item.returnQty, 0).toLocaleString('en-IN')}</strong>
                                    </div>
                                  )}

                                  {/* Reason */}
                                  <input type="text" placeholder="Reason (e.g. shop rejected, expired, damaged in transit)" value={returnReason}
                                    onChange={(e) => setReturnReason(e.target.value)}
                                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '14px', boxSizing: 'border-box', marginBottom: '12px', backgroundColor: '#ffffff', color: '#0f172a' }} />

                                  <div style={{ display: 'flex', gap: '10px' }}>
                                    <button type="button" onClick={() => { setReturnFormBill(null); setReturnItems([]); }}
                                      style={{ flex: 1, padding: '12px', backgroundColor: '#ffffff', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
                                      Cancel
                                    </button>
                                    <button type="button" onClick={handleSubmitReturn} disabled={isSubmittingReturn || !returnItems.some(i => i.returnQty > 0)}
                                      style={{ flex: 2, padding: '12px', backgroundColor: isSubmittingReturn ? '#94a3b8' : '#f97316', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: isSubmittingReturn ? 'not-allowed' : 'pointer', fontSize: '14px' }}>
                                      {isSubmittingReturn ? 'Recording...' : `✅ Record ${returnType === 'return' ? 'Return' : 'Damage'}`}
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
  );
}
