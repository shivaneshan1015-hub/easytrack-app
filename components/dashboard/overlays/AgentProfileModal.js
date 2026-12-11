export default function AgentProfileModal({
  agentProfileData,
  agentTargets,
  isLoadingProfile,
  selectedAgentProfile,
  setAgentProfileData,
  setSelectedAgentProfile,
  setTargetModal,
}) {
  return (
    <div role="dialog" aria-modal="true" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '30px', width: '500px', maxHeight: '80vh', overflowY: 'auto', margin: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                      <div>
                        <h2 style={{ margin: '0 0 4px', fontSize: '20px' }}>{selectedAgentProfile.full_name}</h2>
                        <p style={{ margin: '0', fontSize: '13px', color: '#64748b' }}>{selectedAgentProfile.email}</p>
                      </div>
                      <button onClick={() => { setSelectedAgentProfile(null); setAgentProfileData(null); }}
                        style={{ background: 'none', border: 'none', fontSize: '20px', color: '#94a3b8', cursor: 'pointer' }}>✕</button>
                    </div>

                    {isLoadingProfile ? (
                      <p style={{ textAlign: 'center', color: '#64748b' }}>Loading profile...</p>
                    ) : agentProfileData && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                        {/* This Month Summary */}
                        <div style={{ backgroundColor: '#f8fafc', borderRadius: '8px', padding: '16px' }}>
                          <h3 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: 'bold', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>This Month</h3>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            <div style={{ backgroundColor: '#ffffff', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                              <p style={{ margin: '0 0 4px', fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>WORKING DAYS</p>
                              <strong style={{ fontSize: '24px', color: '#16a34a' }}>{agentProfileData.workingDays}</strong>
                            </div>
                            <div style={{ backgroundColor: '#ffffff', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                              <p style={{ margin: '0 0 4px', fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>LEAVES TAKEN</p>
                              <strong style={{ fontSize: '24px', color: '#f59e0b' }}>{agentProfileData.leavesThisMonth}</strong>
                            </div>
                            <div style={{ backgroundColor: '#ffffff', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                              <p style={{ margin: '0 0 4px', fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>BILLS</p>
                              <strong style={{ fontSize: '24px', color: '#2563eb' }}>{agentProfileData.billsThisMonth}</strong>
                            </div>
                            <div style={{ backgroundColor: '#ffffff', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                              <p style={{ margin: '0 0 4px', fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>COLLECTION %</p>
                              <strong style={{ fontSize: '24px', color: agentProfileData.collectionRate >= 80 ? '#16a34a' : '#f59e0b' }}>{agentProfileData.collectionRate}%</strong>
                            </div>
                          </div>
                          <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                            <span style={{ fontSize: '13px', color: '#475569' }}>Total Sales</span>
                            <strong style={{ color: '#2563eb' }}>₹{agentProfileData.totalSales.toLocaleString('en-IN')}</strong>
                          </div>
                          <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                            <span style={{ fontSize: '13px', color: '#475569' }}>Total Collected</span>
                            <strong style={{ color: '#16a34a' }}>₹{agentProfileData.totalCollected.toLocaleString('en-IN')}</strong>
                          </div>
                        </div>

                        {/* Monthly Targets */}
                        {(() => {
                          const currentMonth = new Date().toISOString().slice(0, 7);
                          const tgt = agentTargets.find(t => t.agent_name === selectedAgentProfile?.full_name);
                          const salesPct = tgt?.sales_target > 0 ? Math.min(100, Math.round(agentProfileData.totalSales / tgt.sales_target * 100)) : 0;
                          const collPct = tgt?.collection_target > 0 ? Math.min(100, Math.round(agentProfileData.totalCollected / tgt.collection_target * 100)) : 0;
                          return (
                            <div style={{ backgroundColor: '#f8fafc', borderRadius: '8px', padding: '16px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 'bold', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Monthly Targets</h3>
                                <button onClick={() => setTargetModal({ agentName: selectedAgentProfile.full_name, month: currentMonth, salesTarget: tgt?.sales_target ?? '', collectionTarget: tgt?.collection_target ?? '' })}
                                  style={{ padding: '4px 10px', backgroundColor: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}>
                                  🎯 {tgt ? 'Edit' : 'Set'} Target
                                </button>
                              </div>
                              {tgt ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                  {tgt.sales_target > 0 && (
                                    <div>
                                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '13px' }}>
                                        <span style={{ color: '#475569' }}>Sales</span>
                                        <span><strong style={{ color: salesPct >= 100 ? '#16a34a' : '#0f172a' }}>₹{agentProfileData.totalSales.toLocaleString('en-IN')}</strong><span style={{ color: '#94a3b8' }}> / ₹{Number(tgt.sales_target).toLocaleString('en-IN')}</span></span>
                                      </div>
                                      <div style={{ height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px' }}>
                                        <div style={{ height: '100%', width: `${salesPct}%`, backgroundColor: salesPct >= 100 ? '#16a34a' : salesPct >= 75 ? '#f59e0b' : '#2563eb', borderRadius: '4px' }} />
                                      </div>
                                      <span style={{ fontSize: '11px', color: '#64748b' }}>{salesPct}% achieved</span>
                                    </div>
                                  )}
                                  {tgt.collection_target > 0 && (
                                    <div>
                                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '13px' }}>
                                        <span style={{ color: '#475569' }}>Collection</span>
                                        <span><strong style={{ color: collPct >= 100 ? '#16a34a' : '#0f172a' }}>₹{agentProfileData.totalCollected.toLocaleString('en-IN')}</strong><span style={{ color: '#94a3b8' }}> / ₹{Number(tgt.collection_target).toLocaleString('en-IN')}</span></span>
                                      </div>
                                      <div style={{ height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px' }}>
                                        <div style={{ height: '100%', width: `${collPct}%`, backgroundColor: collPct >= 100 ? '#16a34a' : collPct >= 75 ? '#f59e0b' : '#2563eb', borderRadius: '4px' }} />
                                      </div>
                                      <span style={{ fontSize: '11px', color: '#64748b' }}>{collPct}% collected</span>
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8', textAlign: 'center', padding: '8px 0' }}>No target set for this month. Click "Set Target" to add one.</p>
                              )}
                            </div>
                          );
                        })()}

                        {/* Leave History */}
                        <div>
                          <h3 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: 'bold', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Leave History</h3>
                          {agentProfileData.allLeaves.length === 0 ? (
                            <p style={{ color: '#64748b', fontSize: '13px' }}>No leaves taken.</p>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                              {agentProfileData.allLeaves.map((leave, i) => (
                                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', backgroundColor: '#f8fafc', borderRadius: '6px', fontSize: '13px' }}>
                                  <span style={{ fontWeight: '500' }}>{new Date(leave.leave_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                                  <span style={{ color: '#64748b' }}>{leave.reason}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
  );
}
