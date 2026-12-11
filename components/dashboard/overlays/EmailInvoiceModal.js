export default function EmailInvoiceModal({
  emailModal,
  emailRecipient,
  handleSendInvoiceEmail,
  isSendingEmail,
  setEmailModal,
  setEmailRecipient,
}) {
  return (
    <div role="dialog" aria-modal="true" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                  <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '30px', width: '100%', maxWidth: '440px', boxSizing: 'border-box' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <h2 style={{ margin: '0', fontSize: '18px' }}>📧 Email Invoice</h2>
                      <button onClick={() => setEmailModal(null)} style={{ background: 'none', border: 'none', fontSize: '20px', color: '#94a3b8', cursor: 'pointer' }}>✕</button>
                    </div>
                    <p style={{ margin: '0 0 20px', fontSize: '13px', color: '#64748b' }}>
                      Sending <strong>{emailModal.billNumber}</strong> for <strong>{emailModal.shopName}</strong>
                    </p>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }} htmlFor="fld-dashboard-20">Recipient Email</label>
                    <input id="fld-dashboard-20"
                      type="email"
                      autoFocus
                      placeholder="shop@example.com"
                      value={emailRecipient}
                      onChange={e => setEmailRecipient(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSendInvoiceEmail()}
                      style={{ width: '100%', padding: '12px 14px', border: '2px solid #cbd5e1', borderRadius: '8px', fontSize: '15px', boxSizing: 'border-box', marginBottom: '20px' }}
                    />
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button onClick={() => setEmailModal(null)} style={{ flex: 1, padding: '12px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
                        Cancel
                      </button>
                      <button onClick={handleSendInvoiceEmail} disabled={isSendingEmail || !emailRecipient.trim()}
                        style={{ flex: 2, padding: '12px', backgroundColor: isSendingEmail ? '#94a3b8' : '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px', cursor: isSendingEmail ? 'not-allowed' : 'pointer' }}>
                        {isSendingEmail ? 'Sending...' : '📧 Send Invoice'}
                      </button>
                    </div>
                  </div>
                </div>
  );
}
