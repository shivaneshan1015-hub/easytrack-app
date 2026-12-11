import VanLoadManager from '../../van/VanLoadManager';
import { notify, confirmDialog } from '../../../lib/dialogs';

export default function ProductsSettings({
  activeAgents,
  addToast,
  loadMasterProducts,
  productsCatalog,
  setProductsCatalog,
  supabase,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>

                            {/* Van Load & Dispatch Management Widget */}
                            <VanLoadManager
                              supabase={supabase}
                              activeAgents={activeAgents}
                              productsCatalog={productsCatalog}
                              addToast={addToast}
                            />

                            {/* 3. Add New Product */}
                            <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '30px' }}>
                              <h3 style={{ margin: '0 0 6px 0', fontSize: '18px' }}>Add New Product</h3>
                              <form onSubmit={async (e) => {
                                e.preventDefault();
                                const form = e.target;
                                const name = form.prodName.value.trim();
                                const price = parseFloat(form.prodPrice.value) || 0;
                                const stock = parseInt(form.prodStock.value) || 0;
                                const threshold = parseInt(form.prodThreshold.value) || 10;
                                if (!name) return notify('Enter product name.');
                                const { error } = await supabase.from('products').insert([{ id: crypto.randomUUID(), name, unit_price: price, inventory_stock: stock, low_stock_threshold: threshold, is_active: true }]);
                                if (error) notify(`Error: ${error.message}`);
                                else { addToast(`✅ "${name}" added!`); form.reset(); loadMasterProducts(); }
                              }} style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', alignItems: 'flex-end', marginTop: '20px' }}>
                                <div style={{ flex: '1', minWidth: '200px' }}>
                                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }} htmlFor="fld-dashboard-10">Product Name</label>
                                  <input id="fld-dashboard-10" type="text" name="prodName" placeholder="e.g. Premium Box" style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box' }} />
                                </div>
                                <div style={{ width: '130px' }}>
                                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }} htmlFor="fld-dashboard-11">Price (₹)</label>
                                  <input id="fld-dashboard-11" type="number" name="prodPrice" placeholder="450" min="0" style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box' }} />
                                </div>
                                <div style={{ width: '130px' }}>
                                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }} htmlFor="fld-dashboard-12">Stock</label>
                                  <input id="fld-dashboard-12" type="number" name="prodStock" placeholder="100" min="0" style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box' }} />
                                </div>
                                <div style={{ width: '130px' }}>
                                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }} htmlFor="fld-dashboard-13">Alert below</label>
                                  <input id="fld-dashboard-13" type="number" name="prodThreshold" placeholder="10" min="0" defaultValue="10" style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box' }} />
                                </div>
                                <button type="submit" style={{ padding: '12px 24px', backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', height: '41px' }}>📦 Add</button>
                              </form>
                            </div>

                            {/* 5. Product Catalog */}
                            <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '30px' }}>
                              <h3 style={{ margin: '0 0 20px 0', fontSize: '18px' }}>Product Catalog</h3>
                              <div style={{ overflowX: 'auto' }}>
                              <table style={{ width: '100%', minWidth: '700px', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead><tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                                  <th style={{ padding: '16px', color: '#475569' }}>Name</th>
                                  <th style={{ padding: '16px', color: '#475569', width: '160px' }}>Price (₹)</th>
                                  <th style={{ padding: '16px', color: '#475569', width: '160px' }}>Stock</th>
                                  <th style={{ padding: '16px', color: '#475569', width: '130px' }}>Min Stock</th>
                                  <th style={{ padding: '16px', color: '#475569', width: '200px' }}>Actions</th>
                                </tr></thead>
                                <tbody>{productsCatalog.filter(p => p.is_active !== false).map((prod) => {
                                  const threshold = prod.low_stock_threshold || 10;
                                  const isLow = threshold > 0 && prod.inventory_stock <= threshold;
                                  return (
                                  <tr key={prod.id} style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: isLow ? '#fffbeb' : 'transparent' }}>
                                    <td style={{ padding: '16px' }}>
                                      <input type="text" value={prod.name} onChange={(e) => { const u = [...productsCatalog]; u[u.findIndex(i => i.id === prod.id)].name = e.target.value; setProductsCatalog(u); }}
                                        style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1' }} />
                                    </td>
                                    <td style={{ padding: '16px' }}>
                                      <input type="number" value={prod.unit_price} onChange={(e) => { const u = [...productsCatalog]; u[u.findIndex(i => i.id === prod.id)].unit_price = e.target.value; setProductsCatalog(u); }}
                                        style={{ width: '110px', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1', color: '#16a34a', fontWeight: 'bold' }} />
                                    </td>
                                    <td style={{ padding: '16px' }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <input type="number" value={prod.inventory_stock} onChange={(e) => { const u = [...productsCatalog]; u[u.findIndex(i => i.id === prod.id)].inventory_stock = e.target.value; setProductsCatalog(u); }}
                                          style={{ width: '90px', padding: '8px', borderRadius: '4px', border: `1px solid ${isLow ? '#dc2626' : '#cbd5e1'}`, fontWeight: 'bold', color: isLow ? '#dc2626' : '#0f172a' }} />
                                        {isLow && <span style={{ fontSize: '14px' }}>⚠️</span>}
                                      </div>
                                    </td>
                                    <td style={{ padding: '16px' }}>
                                      <input type="number" min="0" value={threshold} onChange={(e) => { const u = [...productsCatalog]; u[u.findIndex(i => i.id === prod.id)].low_stock_threshold = parseInt(e.target.value) || 0; setProductsCatalog(u); }}
                                        style={{ width: '80px', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1', color: '#64748b' }} />
                                    </td>
                                    <td style={{ padding: '16px', display: 'flex', gap: '8px' }}>
                                      <button onClick={async () => {
                                        const { error } = await supabase.from('products').update({ name: prod.name, unit_price: parseFloat(prod.unit_price) || 0, inventory_stock: parseInt(prod.inventory_stock) || 0, low_stock_threshold: parseInt(prod.low_stock_threshold) || 0 }).eq('id', prod.id);
                                        if (error) notify('Save failed: ' + error.message); else { addToast('✅ Product saved!'); loadMasterProducts(); }
                                      }} style={{ padding: '8px 12px', backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>Save</button>
                                      <button onClick={async () => {
                                        if (await confirmDialog(`Remove "${prod.name}"?`, { danger: true })) {
                                          const { error } = await supabase.from('products').update({ is_active: false }).eq('id', prod.id);
                                          if (error) notify('Failed.'); else loadMasterProducts();
                                        }
                                      }} style={{ padding: '8px 12px', backgroundColor: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>Remove</button>
                                    </td>
                                  </tr>
                                );
                                })}</tbody>
                              </table>
                              </div>
                            </div>
                          </div>
  );
}
