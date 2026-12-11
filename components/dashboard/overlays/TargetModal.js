export default function TargetModal({
  handleSaveTarget,
  setTargetModal,
  targetModal,
}) {
  return (
    <div role="dialog" aria-modal="true" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                  <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '28px', width: '100%', maxWidth: '400px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                      <div>
                        <h2 style={{ margin: '0 0 2px', fontSize: '18px' }}>🎯 Set Monthly Target</h2>
                        <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>{targetModal.agentName}</p>
                      </div>
                      <button onClick={() => setTargetModal(null)} style={{ background: 'none', border: 'none', fontSize: '20px', color: '#94a3b8', cursor: 'pointer' }}>✕</button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#475569', marginBottom: '6px' }} htmlFor="fld-dashboard-22">Month</label>
                        <input id="fld-dashboard-22" type="month" value={targetModal.month}
                          onChange={(e) => setTargetModal(prev => ({ ...prev, month: e.target.value }))}
                          style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' }} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#475569', marginBottom: '6px' }} htmlFor="fld-dashboard-23">Sales Target (₹)</label>
                        <input id="fld-dashboard-23" type="number" min="0" placeholder="e.g. 100000"
                          value={targetModal.salesTarget}
                          onChange={(e) => setTargetModal(prev => ({ ...prev, salesTarget: e.target.value }))}
                          style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' }} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#475569', marginBottom: '6px' }} htmlFor="fld-dashboard-24">Collection Target (₹)</label>
                        <input id="fld-dashboard-24" type="number" min="0" placeholder="e.g. 80000"
                          value={targetModal.collectionTarget}
                          onChange={(e) => setTargetModal(prev => ({ ...prev, collectionTarget: e.target.value }))}
                          style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' }} />
                      </div>
                      <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                        <button onClick={() => setTargetModal(null)}
                          style={{ flex: 1, padding: '12px', backgroundColor: '#f1f5f9', color: '#64748b', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
                          Cancel
                        </button>
                        <button onClick={handleSaveTarget}
                          style={{ flex: 2, padding: '12px', backgroundColor: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
                          ✓ Save Target
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
  );
}
