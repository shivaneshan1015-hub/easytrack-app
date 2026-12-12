export default function MyRoutePanel({
  myRoute,
  myRouteDist,
}) {
  return (
    <div style={{ marginTop: '10px', padding: '14px', backgroundColor: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: '10px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                            <p style={{ margin: 0, fontSize: '13px', fontWeight: 'bold', color: '#6d28d9' }}>{myRoute.length} stops · ~{myRouteDist} km total</p>
                            {(() => {
                              const dest = myRoute[myRoute.length - 1];
                              const wps = myRoute.slice(0, -1).map(s => `${s.latitude},${s.longitude}`).join('|');
                              const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${dest.latitude},${dest.longitude}${wps ? `&waypoints=${wps}` : ''}&travelmode=driving`;
                              return <a href={mapsUrl} target="_blank" rel="noopener noreferrer" style={{ padding: '6px 14px', backgroundColor: '#16a34a', color: '#fff', textDecoration: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold' }}>🗺️ Open in Maps</a>;
                            })()}
                          </div>
                          {myRoute.map((shop, i) => (
                            <div key={shop.id} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '8px' }}>
                              <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: shop.pendingBills?.length > 0 ? '#f59e0b' : '#7c3aed', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '12px' }}>{i + 1}</div>
                                {i < myRoute.length - 1 && <div style={{ width: '2px', height: '16px', backgroundColor: '#e9d5ff', marginTop: '2px' }} />}
                              </div>
                              <div style={{ flex: 1, paddingTop: '4px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                  <span style={{ fontWeight: '600', fontSize: '13px', color: '#1e293b' }}>{shop.name}</span>
                                  {shop.pendingBills?.length > 0 && <span style={{ fontSize: '10px', backgroundColor: '#fef3c7', color: '#92400e', padding: '1px 6px', borderRadius: '8px', fontWeight: 'bold', border: '1px solid #fbbf24' }}>📦 {shop.pendingBills.length} pending</span>}
                                </div>
                                <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#94a3b8' }}>~{shop.distFromPrev} km from previous</p>
                              </div>
                              <a href={`https://www.google.com/maps/search/?api=1&query=${shop.latitude},${shop.longitude}`} target="_blank" rel="noopener noreferrer"
                                style={{ padding: '4px 10px', backgroundColor: '#f5f3ff', color: '#7c3aed', textDecoration: 'none', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', flexShrink: 0, border: '1px solid #e9d5ff' }}>Maps</a>
                            </div>
                          ))}
                        </div>
  );
}
