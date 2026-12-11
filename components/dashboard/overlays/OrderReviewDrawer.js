export default function OrderReviewDrawer({
  activeAgents,
  handleApproveAndRelease,
  handleQuantityEdit,
  handleUpdateDraft,
  isMobile,
  isUpdating,
  orderItems,
  selectedAgentForOrder,
  selectedOrder,
  setSelectedAgentForOrder,
  setSelectedOrder,
}) {
  return (
    <div style={isMobile ? { position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 199, backgroundColor: '#ffffff', borderRadius: '16px 16px 0 0', padding: '24px 20px calc(80px + env(safe-area-inset-bottom))', maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 -4px 24px rgba(0,0,0,0.15)' } : { width: '400px', backgroundColor: '#ffffff', borderRadius: '8px', border: '2px solid #2563eb', padding: '25px', boxSizing: 'border-box', maxHeight: '90vh', overflowY: 'auto' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <h3 style={{ margin: '0', fontSize: '18px', color: '#1e3a8a' }}>Order Review</h3>
                    <button onClick={() => setSelectedOrder(null)} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '18px', cursor: 'pointer' }}>✕</button>
                  </div>
                  <div style={{ marginBottom: '20px', fontSize: '14px', borderBottom: '1px solid #e2e8f0', paddingBottom: '15px' }}>
                    <p style={{ margin: '0 0 5px' }}><strong>Bill:</strong> {selectedOrder.bill_number}</p>
                    <p style={{ margin: '0' }}><strong>Shop:</strong> {selectedOrder.shops?.name}</p>
                  </div>
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px', color: '#475569' }} htmlFor="fld-dashboard-25">Assign Agent</label>
                    <select id="fld-dashboard-25" value={selectedAgentForOrder} onChange={(e) => setSelectedAgentForOrder(e.target.value)}
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px' }}>
                      <option value="">-- Select Agent --</option>
                      {activeAgents.map(agent => <option key={agent.id} value={agent.name}>{agent.name}</option>)}
                    </select>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <h4 style={{ fontSize: '14px', margin: '0', color: '#475569' }}>Products</h4>
                    <span style={{ fontSize: '11px', color: '#94a3b8' }}>Live stock</span>
                  </div>
                  {orderItems.map((item, idx) => {
                    const stock = item.products?.inventory_stock || 0;
                    const isOutOfStock = stock === 0;
                    const isShortage = item.quantity > stock && stock > 0;
                    return (
                      <div key={item.id || idx} style={{ padding: '10px', backgroundColor: isOutOfStock ? '#fff5f5' : isShortage ? '#fffbeb' : '#f8fafc', borderRadius: '6px', marginBottom: '10px', border: isOutOfStock ? '1px solid #fecaca' : isShortage ? '1px solid #fbbf24' : '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ flexGrow: 1 }}>
                            <span style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: isOutOfStock ? '#991b1b' : '#0f172a' }}>{item.products?.name}</span>
                            <span style={{ fontSize: '12px', color: isOutOfStock ? '#dc2626' : isShortage ? '#d97706' : '#64748b' }}>
                              {isOutOfStock ? '⛔ Out of stock' : isShortage ? `⚠️ Only ${stock} in stock` : `✅ Stock: ${stock}`}
                            </span>
                          </div>
                          <input type="number" min="1" value={item.quantity} onChange={(e) => handleQuantityEdit(idx, e.target.value)}
                            style={{ width: '65px', padding: '6px', borderRadius: '4px', border: '1px solid #cbd5e1', textAlign: 'center' }} />
                        </div>
                      </div>
                    );
                  })}
                  <div style={{ marginTop: '20px', paddingTop: '15px', borderTop: '2px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <span style={{ fontWeight: 'bold', color: '#475569' }}>Total:</span>
                    <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#16a34a' }}>₹{orderItems.reduce((acc, curr) => acc + ((curr.unit_price_used ?? curr.products?.unit_price ?? 0) * curr.quantity), 0).toLocaleString('en-IN')}</span>
                  </div>
                  {orderItems.some(item => (item.products?.inventory_stock || 0) === 0) && (
                    <div style={{ padding: '10px', backgroundColor: '#fff5f5', border: '1px solid #fecaca', borderRadius: '6px', marginBottom: '12px', fontSize: '12px', color: '#991b1b' }}>
                      ⛔ Some items are out of stock. Please adjust quantities before approving.
                    </div>
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <button onClick={handleUpdateDraft} disabled={isUpdating} style={{ width: '100%', padding: '10px', backgroundColor: '#ffffff', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>💾 Save Changes</button>
                    <button onClick={handleApproveAndRelease} disabled={isUpdating} style={{ width: '100%', padding: '14px', backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>🚀 Approve & Release</button>
                  </div>
                </div>
  );
}
