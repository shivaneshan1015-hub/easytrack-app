import InteractiveRouteMap from '../InteractiveRouteMap';
import { notify } from '../../../lib/dialogs';

export default function RoutesTab({
  activeAgents,
  beatNewAgent,
  beatNewDay,
  beatNewShop,
  beatPlan,
  captureRouteStartGps,
  customStartLat,
  customStartLng,
  generateGoogleMapsUrl,
  generateOptimizedRoute,
  isAddingBeat,
  isCapturingRouteGps,
  isGeneratingRoute,
  loadBeatPlan,
  optimizedRoute,
  registeredShops,
  routeAgent,
  routeStartCoords,
  routeStartMode,
  routeTotalDistance,
  setBeatNewAgent,
  setBeatNewDay,
  setBeatNewShop,
  setCustomStartLat,
  setCustomStartLng,
  setIsAddingBeat,
  setRouteAgent,
  setRouteStartMode,
  shopsList,
  supabase,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>

                    {/* ── WEEKLY BEAT PLAN ── */}
                    <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '30px' }}>
                      <h3 style={{ margin: '0 0 6px 0', fontSize: '18px' }}>📅 Weekly Beat Plan</h3>
                      <p style={{ margin: '0 0 20px', fontSize: '13px', color: '#64748b' }}>Assign which shops each agent visits on which day of the week.</p>

                      {/* Add assignment */}
                      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: '24px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }} htmlFor="fld-dashboard-4">Day</label>
                          <select id="fld-dashboard-4" value={beatNewDay} onChange={e => setBeatNewDay(e.target.value)}
                            style={{ padding: '9px 12px', border: '1.5px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', backgroundColor: '#ffffff' }}>
                            {['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map((d,i) => (
                              <option key={i} value={String(i)}>{d}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }} htmlFor="fld-dashboard-5">Shop</label>
                          <select id="fld-dashboard-5" value={beatNewShop} onChange={e => setBeatNewShop(e.target.value)}
                            style={{ padding: '9px 12px', border: '1.5px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', backgroundColor: '#ffffff', minWidth: '180px' }}>
                            <option value="">-- Select Shop --</option>
                            {shopsList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                          </select>
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }} htmlFor="fld-dashboard-6">Agent</label>
                          <select id="fld-dashboard-6" value={beatNewAgent} onChange={e => setBeatNewAgent(e.target.value)}
                            style={{ padding: '9px 12px', border: '1.5px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', backgroundColor: '#ffffff', minWidth: '160px' }}>
                            <option value="">-- Select Agent --</option>
                            {activeAgents.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
                          </select>
                        </div>
                        <button disabled={isAddingBeat || !beatNewShop || !beatNewAgent} onClick={async () => {
                          setIsAddingBeat(true);
                          const { error } = await supabase.from('beat_plans').upsert([{
                            shop_id: beatNewShop,
                            employee_name: beatNewAgent,
                            day_of_week: parseInt(beatNewDay),
                          }], { onConflict: 'shop_id,day_of_week' });
                          setIsAddingBeat(false);
                          if (error) notify('Failed: ' + error.message);
                          else { setBeatNewShop(''); setBeatNewAgent(''); loadBeatPlan(); }
                        }} style={{ padding: '9px 20px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', height: '40px' }}>
                          {isAddingBeat ? 'Saving...' : '➕ Assign'}
                        </button>
                      </div>

                      {/* Beat plan table grouped by day */}
                      {beatPlan.length === 0 ? (
                        <p style={{ color: '#94a3b8', fontSize: '13px' }}>No assignments yet.</p>
                      ) : (
                        <div style={{ overflowX: 'auto' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                            <thead><tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                              <th style={{ padding: '10px 14px', textAlign: 'left', color: '#475569' }}>Day</th>
                              <th style={{ padding: '10px 14px', textAlign: 'left', color: '#475569' }}>Shop</th>
                              <th style={{ padding: '10px 14px', textAlign: 'left', color: '#475569' }}>Agent</th>
                              <th style={{ padding: '10px 14px', textAlign: 'left', color: '#475569' }}>Action</th>
                            </tr></thead>
                            <tbody>{beatPlan.map(bp => (
                              <tr key={bp.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: '10px 14px', fontWeight: '600', color: '#334155' }}>
                                  {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][bp.day_of_week]}
                                </td>
                                <td style={{ padding: '10px 14px' }}>{bp.shops?.name || '—'}</td>
                                <td style={{ padding: '10px 14px', color: '#475569' }}>{bp.employee_name}</td>
                                <td style={{ padding: '10px 14px' }}>
                                  <button onClick={async () => {
                                    await supabase.from('beat_plans').delete().eq('id', bp.id);
                                    loadBeatPlan();
                                  }} style={{ padding: '4px 10px', backgroundColor: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>Remove</button>
                                </td>
                              </tr>
                            ))}</tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    {/* ── AI ROUTE OPTIMIZER ── */}
                    <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                        <span style={{ fontSize: '24px' }}>🤖</span>
                        <h3 style={{ margin: '0', fontSize: '18px', fontWeight: 'bold' }}>AI Route Optimizer</h3>
                      </div>
                      <p style={{ margin: '0 0 4px', fontSize: '13px', color: '#64748b' }}>Uses today's beat plan shops for the selected agent. Falls back to approved orders if no beat plan is set.</p>
                      <p style={{ margin: '0 0 20px', fontSize: '12px', color: '#94a3b8' }}>Today: {['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][new Date().getDay()]}</p>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                        {/* Agent Selector */}
                        <div>
                          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px', fontSize: '13px' }} htmlFor="fld-dashboard-7">Select Agent</label>
                          <select id="fld-dashboard-7" value={routeAgent} onChange={e => setRouteAgent(e.target.value)}
                            style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', backgroundColor: '#ffffff' }}>
                            <option value="">-- Select Agent --</option>
                            {activeAgents.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
                          </select>
                        </div>

                        {/* Starting Point */}
                        <div>
                          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', fontSize: '13px' }}>Starting Point</label>
                          <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                            <button type="button"
                              onClick={() => setRouteStartMode('gps')}
                              style={{ flex: 1, padding: '10px', borderRadius: '8px', border: `2px solid ${routeStartMode === 'gps' ? '#2563eb' : '#e2e8f0'}`, backgroundColor: routeStartMode === 'gps' ? '#eff6ff' : '#ffffff', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', color: routeStartMode === 'gps' ? '#1d4ed8' : '#475569' }}>
                              📍 My Current Location (HQ)
                            </button>
                            <button type="button"
                              onClick={() => setRouteStartMode('custom')}
                              style={{ flex: 1, padding: '10px', borderRadius: '8px', border: `2px solid ${routeStartMode === 'custom' ? '#2563eb' : '#e2e8f0'}`, backgroundColor: routeStartMode === 'custom' ? '#eff6ff' : '#ffffff', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', color: routeStartMode === 'custom' ? '#1d4ed8' : '#475569' }}>
                              ✏️ Custom Location
                            </button>
                          </div>

                          {routeStartMode === 'gps' && (
                            <div>
                              <button type="button" onClick={captureRouteStartGps}
                                disabled={isCapturingRouteGps}
                                style={{ width: '100%', padding: '12px', backgroundColor: routeStartCoords ? '#10b981' : '#0f172a', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}>
                                {isCapturingRouteGps ? '📡 Getting Location...' : routeStartCoords ? `✅ Location Captured (${routeStartCoords.lat.toFixed(4)}, ${routeStartCoords.lng.toFixed(4)})` : '📍 Capture My Current Location'}
                              </button>
                            </div>
                          )}

                          {routeStartMode === 'custom' && (
                            <div style={{ display: 'flex', gap: '10px' }}>
                              <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', fontSize: '12px', color: '#64748b', marginBottom: '4px' }} htmlFor="fld-dashboard-8">Latitude</label>
                                <input id="fld-dashboard-8" type="number" step="0.0001" placeholder="e.g. 9.9252" value={customStartLat}
                                  onChange={e => setCustomStartLat(e.target.value)}
                                  style={{ width: '100%', padding: '10px', border: '1.5px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }} />
                              </div>
                              <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', fontSize: '12px', color: '#64748b', marginBottom: '4px' }} htmlFor="fld-dashboard-9">Longitude</label>
                                <input id="fld-dashboard-9" type="number" step="0.0001" placeholder="e.g. 78.1198" value={customStartLng}
                                  onChange={e => setCustomStartLng(e.target.value)}
                                  style={{ width: '100%', padding: '10px', border: '1.5px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }} />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Generate Button */}
                        <button type="button" onClick={generateOptimizedRoute}
                          disabled={isGeneratingRoute || !routeAgent}
                          style={{ padding: '14px', backgroundColor: isGeneratingRoute ? '#94a3b8' : '#7c3aed', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '15px', cursor: isGeneratingRoute || !routeAgent ? 'not-allowed' : 'pointer' }}>
                          {isGeneratingRoute ? '🤖 Optimizing Route...' : '🤖 Generate Optimized Route'}
                        </button>
                      </div>
                    </div>

                    {/* ── OPTIMIZED ROUTE RESULT ── */}
                    {optimizedRoute.length > 0 && (
                      <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                          <div>
                            <h3 style={{ margin: '0 0 4px', fontSize: '16px', fontWeight: 'bold' }}>🗺️ Optimized Route for {routeAgent}</h3>
                            <p style={{ margin: '0', fontSize: '13px', color: '#64748b' }}>
                              {optimizedRoute.length} stops • Est. distance: ~{routeTotalDistance} km
                            </p>
                          </div>
                          <a href={generateGoogleMapsUrl()} target="_blank" rel="noopener noreferrer"
                            style={{ padding: '10px 20px', backgroundColor: '#16a34a', color: '#ffffff', textDecoration: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px' }}>
                            🗺️ Open in Google Maps
                          </a>
                        </div>

                        {/* Route Steps */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                          {/* Start point */}
                          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', paddingBottom: '12px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#0f172a', color: '#4ade80', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px', flexShrink: 0 }}>🏠</div>
                              <div style={{ width: '2px', flex: 1, backgroundColor: '#e2e8f0', marginTop: '4px', minHeight: '20px' }}></div>
                            </div>
                            <div style={{ paddingTop: '6px' }}>
                              <p style={{ margin: '0', fontWeight: 'bold', fontSize: '14px' }}>Starting Point</p>
                              <p style={{ margin: '0', fontSize: '12px', color: '#64748b' }}>{routeStartMode === 'gps' ? 'Your Current Location (HQ)' : 'Custom Location'}</p>
                            </div>
                          </div>

                          {optimizedRoute.map((shop, i) => (
                            <div key={shop.id} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', paddingBottom: '12px' }}>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#2563eb', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '13px', flexShrink: 0 }}>{i + 1}</div>
                                {i < optimizedRoute.length - 1 && <div style={{ width: '2px', flex: 1, backgroundColor: '#e2e8f0', marginTop: '4px', minHeight: '20px' }}></div>}
                              </div>
                              <div style={{ paddingTop: '6px', flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                  <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                      <p style={{ margin: '0', fontWeight: 'bold', fontSize: '14px' }}>{shop.name}</p>
                                      {shop.pendingBills?.length > 0 && (
                                        <span style={{ backgroundColor: '#fef3c7', color: '#92400e', fontSize: '10px', fontWeight: 'bold', padding: '2px 7px', borderRadius: '10px', border: '1px solid #fbbf24' }}>
                                          📦 {shop.pendingBills.length} pending
                                        </span>
                                      )}
                                    </div>
                                    <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>📞 {shop.phone_number || 'No contact'}</p>
                                    {shop.distanceFromPrev && <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#94a3b8' }}>~{shop.distanceFromPrev} km from previous stop</p>}
                                  </div>
                                  <a href={`https://www.google.com/maps/search/?api=1&query=${shop.latitude},${shop.longitude}`}
                                    target="_blank" rel="noopener noreferrer"
                                    style={{ padding: '4px 10px', backgroundColor: '#f1f5f9', color: '#475569', textDecoration: 'none', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', flexShrink: 0 }}>
                                    Maps
                                  </a>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* ── LIVE MAP ── */}
                    <div>
                      <h3 style={{ fontSize: '15px', margin: '0 0 12px', fontWeight: 'bold' }}>📍 All Shop Locations</h3>
                      <InteractiveRouteMap shops={optimizedRoute.length > 0 ? optimizedRoute : registeredShops} />
                    </div>

                  </div>
  );
}
