

export default function BookingTab({
  addOrderItemRow,
  bookingProductSearch,
  captureGpsLocation,
  captureShopGpsLocation,
  decrementQty,
  gpsStatus,
  handleRowPriceChange,
  handleShopSelect,
  handleSubmitOrder,
  incrementQty,
  isCapturingShopGps,
  isNewShop,
  lastSubmittedOrder,
  myMonthCollected,
  myMonthSales,
  myTarget,
  newShopName,
  orderItems,
  productCatalog,
  profile,
  removeOrderItemRow,
  selectProductForRow,
  selectedShop,
  selectedShopData,
  selectedShopMissingGps,
  setBookingProductSearch,
  setIsNewShop,
  setLastSubmittedOrder,
  setNewShopName,
  setSelectedShop,
  setSelectedShopData,
  setShopCreditInfo,
  setShopGpsStatus,
  setShopLastOrder,
  setShopPriceOverrides,
  setWhatsappNumber,
  shopCreditInfo,
  shopGpsStatus,
  shopLastOrder,
  shopPriceOverrides,
  shops,
  whatsappNumber,
}) {
  return (
    <>
              {lastSubmittedOrder && (
                <div style={{ marginBottom: '20px', padding: '20px', backgroundColor: '#f0fdf4', border: '2px solid #bbf7d0', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div>
                      <p style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: '#15803d' }}>✅ Order Submitted!</p>
                      <p style={{ margin: '2px 0 0', fontSize: '13px', color: '#64748b' }}>{lastSubmittedOrder.billNumber} · {lastSubmittedOrder.shopName}</p>
                    </div>
                    <button type="button" onClick={() => setLastSubmittedOrder(null)} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}>✕</button>
                  </div>
                  {lastSubmittedOrder.items.map((it, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '5px 0', borderTop: i === 0 ? '1px solid #bbf7d0' : 'none' }}>
                      <span style={{ color: '#374151' }}>{it.qty} × {it.name}</span>
                      <span style={{ fontWeight: '600', color: '#15803d' }}>₹{it.total.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', paddingTop: '8px', borderTop: '2px solid #bbf7d0', fontWeight: 'bold', fontSize: '15px' }}>
                    <span style={{ color: '#0f172a' }}>Total</span>
                    <span style={{ color: '#15803d' }}>₹{lastSubmittedOrder.total.toLocaleString('en-IN')}</span>
                  </div>
                  <p style={{ margin: '10px 0 0', fontSize: '12px', color: '#64748b', textAlign: 'center' }}>Pending owner approval · visible in Pending Orders</p>
                </div>
              )}
              <form id="bookOrderForm" onSubmit={handleSubmitOrder}>
                {myTarget && (() => {
                  const salesPct = myTarget.sales_target > 0 ? Math.min(100, Math.round(myMonthSales / myTarget.sales_target * 100)) : 0;
                  const collPct = myTarget.collection_target > 0 ? Math.min(100, Math.round(myMonthCollected / myTarget.collection_target * 100)) : 0;
                  return (
                    <div style={{ marginBottom: '20px', backgroundColor: '#eff6ff', borderRadius: '8px', padding: '14px', border: '1px solid #bfdbfe' }}>
                      <p style={{ margin: '0 0 10px', fontSize: '12px', fontWeight: 'bold', color: '#1e40af', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        🎯 {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })} Targets
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {myTarget.sales_target > 0 && (
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '3px' }}>
                              <span style={{ color: '#475569' }}>Sales · ₹{myMonthSales.toLocaleString('en-IN')} / ₹{Number(myTarget.sales_target).toLocaleString('en-IN')}</span>
                              <span style={{ fontWeight: 'bold', color: salesPct >= 100 ? '#16a34a' : '#1e40af' }}>{salesPct}%</span>
                            </div>
                            <div style={{ height: '6px', backgroundColor: '#dbeafe', borderRadius: '3px' }}>
                              <div style={{ height: '100%', width: `${salesPct}%`, backgroundColor: salesPct >= 100 ? '#16a34a' : '#2563eb', borderRadius: '3px' }} />
                            </div>
                          </div>
                        )}
                        {myTarget.collection_target > 0 && (
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '3px' }}>
                              <span style={{ color: '#475569' }}>Collection · ₹{myMonthCollected.toLocaleString('en-IN')} / ₹{Number(myTarget.collection_target).toLocaleString('en-IN')}</span>
                              <span style={{ fontWeight: 'bold', color: collPct >= 100 ? '#16a34a' : '#1e40af' }}>{collPct}%</span>
                            </div>
                            <div style={{ height: '6px', backgroundColor: '#dbeafe', borderRadius: '3px' }}>
                              <div style={{ height: '100%', width: `${collPct}%`, backgroundColor: collPct >= 100 ? '#16a34a' : '#2563eb', borderRadius: '3px' }} />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}
                <div style={{ marginBottom: '25px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#16a34a', display: 'inline-block', flexShrink: 0 }}></span>
                    <p style={{ margin: 0, fontSize: '20px', fontWeight: 'bold', color: '#0f172a' }}>
                      {(() => { const hour = new Date().getHours(); return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'; })()}, {profile?.full_name?.split(' ')[0] || 'there'}
                    </p>
                  </div>
                </div>

                <div style={{ marginBottom: '25px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <label style={{ fontWeight: 'bold' }}>Select Retailer Shop</label>
                    <button type="button" onClick={() => { setIsNewShop(!isNewShop); setSelectedShop(''); setSelectedShopData(null); setShopGpsStatus(''); setShopCreditInfo(null); setShopLastOrder(null); setShopPriceOverrides({}); }}
                      style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}>
                      {isNewShop ? '← Existing' : '➕ New Shop'}
                    </button>
                  </div>
                  {!isNewShop ? (
                    <div>
                      <select value={selectedShop} onChange={(e) => handleShopSelect(e.target.value)}
                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '2px solid #cbd5e1', fontSize: '16px', backgroundColor: '#ffffff', color: '#0f172a' }}>
                        <option value="">-- Select Existing Shop --</option>
                        {shops.map((shop) => <option key={shop.id} value={shop.id}>{shop.name}{!shop.latitude ? ' 📍 (No GPS)' : ''}</option>)}
                      </select>
                      {selectedShopMissingGps && (
                        <div style={{ marginTop: '12px', padding: '14px', backgroundColor: '#fffbeb', border: '1.5px solid #fbbf24', borderRadius: '8px' }}>
                          <p style={{ margin: '0 0 10px', fontSize: '13px', color: '#92400e', fontWeight: '500' }}>⚠️ No GPS saved. Capture it now!</p>
                          <button type="button" onClick={captureShopGpsLocation} disabled={isCapturingShopGps}
                            style={{ width: '100%', padding: '12px', backgroundColor: isCapturingShopGps ? '#94a3b8' : '#f59e0b', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: isCapturingShopGps ? 'not-allowed' : 'pointer' }}>
                            {isCapturingShopGps ? '📡 Getting Location...' : '📍 Capture Shop Location'}
                          </button>
                          {shopGpsStatus && <p style={{ margin: '8px 0 0', fontSize: '13px', color: shopGpsStatus.includes('✅') ? '#16a34a' : '#dc2626', fontWeight: '500', textAlign: 'center' }}>{shopGpsStatus}</p>}
                        </div>
                      )}
                      {selectedShopData && selectedShopData.latitude && (
                        <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#16a34a' }}>✅ GPS: {parseFloat(selectedShopData.latitude).toFixed(4)}, {parseFloat(selectedShopData.longitude).toFixed(4)}</p>
                      )}
                      {shopCreditInfo && shopCreditInfo.limit > 0 && (() => {
                        const pct = (shopCreditInfo.used / shopCreditInfo.limit) * 100;
                        const available = Math.max(0, shopCreditInfo.limit - shopCreditInfo.used);
                        const badge = pct >= 100
                          ? { bg: '#fee2e2', color: '#dc2626', text: `Over limit — ₹${shopCreditInfo.used.toLocaleString('en-IN')} used of ₹${shopCreditInfo.limit.toLocaleString('en-IN')}` }
                          : pct >= 80
                          ? { bg: '#fef3c7', color: '#d97706', text: 'Near limit' }
                          : { bg: '#dcfce7', color: '#16a34a', text: `₹${available.toLocaleString('en-IN')} available` };
                        return (
                          <span style={{ display: 'inline-block', marginTop: '10px', padding: '5px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', backgroundColor: badge.bg, color: badge.color }}>
                            {badge.text}
                          </span>
                        );
                      })()}
                      {shopLastOrder ? (
                        <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#94a3b8' }}>
                          Last order: {shopLastOrder.daysAgo === 0 ? 'today' : shopLastOrder.daysAgo === 1 ? '1 day ago' : `${shopLastOrder.daysAgo} days ago`} · ₹{shopLastOrder.amount.toLocaleString('en-IN')}
                        </p>
                      ) : selectedShop && (
                        <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#94a3b8' }}>No previous orders</p>
                      )}
                    </div>
                  ) : (
                    <div style={{ padding: '15px', border: '2px solid #2563eb', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
                      <input type="text" placeholder="Store Name" value={newShopName} onChange={(e) => setNewShopName(e.target.value)}
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', marginBottom: '10px', boxSizing: 'border-box' }} />
                      <input type="tel" placeholder="WhatsApp Number" value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)}
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', marginBottom: '10px', boxSizing: 'border-box' }} />
                      <button type="button" onClick={captureGpsLocation}
                        style={{ width: '100%', padding: '12px', backgroundColor: gpsStatus.includes('Locked') ? '#10b981' : '#0f172a', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: 'bold' }}>
                        {gpsStatus}
                      </button>
                    </div>
                  )}
                </div>

                <div style={{ marginBottom: '30px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <label style={{ fontWeight: 'bold' }}>Order Items</label>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>{productCatalog.length} products</span>
                  </div>
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={bookingProductSearch}
                    onChange={e => setBookingProductSearch(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #cbd5e1', fontSize: '14px', marginBottom: '12px', boxSizing: 'border-box', backgroundColor: '#f8fafc' }}
                  />
                  {orderItems.map((item, index) => {
                    const filtered = bookingProductSearch.trim()
                      ? productCatalog.filter(p => p.name.toLowerCase().includes(bookingProductSearch.trim().toLowerCase()))
                      : productCatalog;
                    const selectedProd = productCatalog.find(p => p.id === item.productId);
                    const isLockedPrice = selectedProd && shopPriceOverrides[selectedProd.id] !== undefined;
                    const rowPrice = selectedProd ? (item.price ?? selectedProd.unit_price) : 0;
                    const rowTotal = selectedProd ? rowPrice * item.quantity : 0;
                    const maxQty = selectedProd ? Math.max(1, selectedProd.inventory_stock ?? Infinity) : Infinity;
                    return (
                      <div key={index} style={{ marginBottom: '10px', padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        {selectedProd ? (
                          <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <div>
                                <p style={{ margin: 0, fontWeight: 'bold', fontSize: '15px', color: '#0f172a' }}>{selectedProd.name}</p>
                                {isLockedPrice ? (
                                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>🔒 ₹{rowPrice.toLocaleString('en-IN')} · shop rate · {selectedProd.inventory_stock ?? 0} in stock</p>
                                ) : (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                                    <span style={{ fontSize: '12px', color: '#64748b' }}>₹</span>
                                    <input type="number" min="0" max={selectedProd.unit_price} step="1" value={rowPrice}
                                      onChange={(e) => handleRowPriceChange(index, e.target.value)}
                                      style={{ width: '80px', padding: '4px 6px', border: '1.5px solid #cbd5e1', borderRadius: '5px', fontSize: '13px' }} />
                                    <span style={{ fontSize: '12px', color: '#94a3b8' }}>/ MRP ₹{selectedProd.unit_price.toLocaleString('en-IN')} · {selectedProd.inventory_stock ?? 0} in stock</span>
                                  </div>
                                )}
                              </div>
                              {orderItems.length > 1 && (
                                <button type="button" onClick={() => removeOrderItemRow(index)}
                                  style={{ padding: '4px 8px', background: 'none', border: 'none', color: '#dc2626', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px' }}>✕</button>
                              )}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '10px' }}>
                              <button type="button" onClick={() => decrementQty(index)} disabled={item.quantity <= 1}
                                style={{ width: '36px', height: '36px', borderRadius: '50%', border: '1.5px solid #cbd5e1', backgroundColor: '#ffffff', fontSize: '18px', fontWeight: 'bold', color: item.quantity <= 1 ? '#cbd5e1' : '#0f172a', cursor: item.quantity <= 1 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>−</button>
                              <span style={{ minWidth: '24px', textAlign: 'center', fontSize: '16px', fontWeight: 'bold' }}>{item.quantity}</span>
                              <button type="button" onClick={() => incrementQty(index)} disabled={item.quantity >= maxQty}
                                style={{ width: '36px', height: '36px', borderRadius: '50%', border: '1.5px solid #cbd5e1', backgroundColor: '#ffffff', fontSize: '18px', fontWeight: 'bold', color: item.quantity >= maxQty ? '#cbd5e1' : '#0f172a', cursor: item.quantity >= maxQty ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>+</button>
                              <span style={{ marginLeft: 'auto', fontSize: '13px', color: '#475569' }}>= <strong style={{ color: '#0f172a' }}>₹{rowTotal.toLocaleString('en-IN')}</strong></span>
                            </div>
                          </>
                        ) : filtered.length === 0 ? (
                          <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8' }}>No products match your search.</p>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            {filtered.slice(0, 8).map(prod => (
                              <button type="button" key={prod.id} onClick={() => selectProductForRow(index, prod.id)}
                                style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', backgroundColor: '#ffffff', border: '1.5px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', textAlign: 'left' }}>
                                <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#0f172a' }}>{prod.name}</span>
                                <span style={{ fontSize: '12px', color: '#64748b' }}>
                                  {shopPriceOverrides[prod.id] !== undefined ? `🔒 ₹${shopPriceOverrides[prod.id].toLocaleString('en-IN')}` : `₹${prod.unit_price.toLocaleString('en-IN')}`} · {prod.inventory_stock ?? 0} in stock
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <button type="button" onClick={addOrderItemRow} style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}>➕ Add product</button>
                </div>
              </form>
              </>
  );
}
