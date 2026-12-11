export default function BillLedgerDrawer({
  billPaymentHistory,
  isMobile,
  selectedBillLedger,
  setSelectedBillLedger,
}) {
  return (
    <div style={isMobile ? { position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 199, backgroundColor: '#ffffff', borderRadius: '16px 16px 0 0', padding: '24px 20px calc(80px + env(safe-area-inset-bottom))', maxHeight: '72vh', overflowY: 'auto', boxShadow: '0 -4px 24px rgba(0,0,0,0.15)' } : { width: '420px', backgroundColor: '#ffffff', borderRadius: '8px', border: '2px solid #2563eb', padding: '25px', boxSizing: 'border-box' }} className="no-print">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <h3 style={{ margin: '0', fontSize: '16px', color: '#1e3a8a' }}>💳 {selectedBillLedger.bill_number}</h3>
                    <button onClick={() => setSelectedBillLedger(null)} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '18px', cursor: 'pointer' }}>✕</button>
                  </div>
                  <p style={{ margin: '0 0 16px', fontSize: '13px', color: '#64748b', borderBottom: '2px solid #e2e8f0', paddingBottom: '14px' }}>{selectedBillLedger.shops?.name}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: isMobile ? undefined : '450px', overflowY: isMobile ? undefined : 'auto', marginBottom: '16px' }}>
                    {billPaymentHistory.length === 0 ? (
                      <p style={{ color: '#64748b', fontSize: '13px', textAlign: 'center', padding: '10px 0' }}>
                        {parseFloat(selectedBillLedger.amount_received || 0) > 0
                          ? 'No itemized payments (this bill was paid before payment tracking was added).'
                          : 'No payments logged yet for this bill.'}
                      </p>
                    ) : billPaymentHistory.map((p, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderLeft: '4px solid #16a34a', backgroundColor: '#f0fdf4', borderRadius: '0 6px 6px 0', fontSize: '13px' }}>
                        <div>
                          <span style={{ fontWeight: 'bold', color: '#15803d' }}>₹{parseFloat(p.amount).toLocaleString('en-IN')}</span>
                          <span style={{ marginLeft: '8px', color: '#64748b' }}>{p.payment_mode}</span>
                        </div>
                        <span style={{ color: '#64748b', fontSize: '12px' }}>{new Date(p.paid_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', paddingTop: '12px', borderTop: '1px dashed #e2e8f0', fontSize: '13px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Bill Value:</span><strong>₹{parseFloat(selectedBillLedger.bill_amount || 0).toLocaleString('en-IN')}</strong></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Total Paid:</span><strong style={{ color: '#16a34a' }}>₹{parseFloat(selectedBillLedger.amount_received || 0).toLocaleString('en-IN')}</strong></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Pending:</span><strong style={{ color: parseFloat(selectedBillLedger.pending_amount || 0) > 0 ? '#dc2626' : '#16a34a' }}>₹{parseFloat(selectedBillLedger.pending_amount || 0).toLocaleString('en-IN')}</strong>
                    </div>
                  </div>
                </div>
  );
}
