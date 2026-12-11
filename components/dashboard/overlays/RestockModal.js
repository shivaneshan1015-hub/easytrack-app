export default function RestockModal({
  handleRestock,
  restockModal,
  restockQty,
  setRestockModal,
  setRestockQty,
}) {
  return (
    <div role="dialog" aria-modal="true" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                  <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '28px', width: '100%', maxWidth: '380px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                      <div>
                        <h3 style={{ margin: '0 0 4px', fontSize: '18px', color: '#0f172a' }}>Restock Product</h3>
                        <p style={{ margin: '0', fontSize: '13px', color: '#64748b' }}>{restockModal.name}</p>
                      </div>
                      <button onClick={() => setRestockModal(null)} style={{ background: 'none', border: 'none', fontSize: '20px', color: '#94a3b8', cursor: 'pointer', lineHeight: 1 }}>✕</button>
                    </div>
                    <div style={{ backgroundColor: '#f8fafc', borderRadius: '8px', padding: '12px 16px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '13px', color: '#64748b' }}>Current stock</span>
                      <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#dc2626' }}>{restockModal.currentStock} units</span>
                    </div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#374151', marginBottom: '8px' }} htmlFor="fld-dashboard-21">Units to add</label>
                    <input id="fld-dashboard-21"
                      type="number"
                      min="1"
                      placeholder="e.g. 50"
                      value={restockQty}
                      onChange={(e) => setRestockQty(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleRestock()}
                      autoFocus
                      style={{ width: '100%', padding: '12px', border: '2px solid #cbd5e1', borderRadius: '8px', fontSize: '16px', boxSizing: 'border-box', marginBottom: '16px' }}
                    />
                    {restockQty && parseInt(restockQty) > 0 && (
                      <p style={{ margin: '0 0 16px', fontSize: '13px', color: '#16a34a', fontWeight: '500' }}>
                        New stock will be: {restockModal.currentStock + parseInt(restockQty)} units
                      </p>
                    )}
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button onClick={() => setRestockModal(null)}
                        style={{ flex: 1, padding: '12px', backgroundColor: '#f1f5f9', color: '#64748b', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
                        Cancel
                      </button>
                      <button onClick={handleRestock} disabled={!restockQty || parseInt(restockQty) <= 0}
                        style={{ flex: 2, padding: '12px', backgroundColor: !restockQty || parseInt(restockQty) <= 0 ? '#94a3b8' : '#f59e0b', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: !restockQty || parseInt(restockQty) <= 0 ? 'not-allowed' : 'pointer' }}>
                        ✓ Add Stock
                      </button>
                    </div>
                  </div>
                </div>
  );
}
