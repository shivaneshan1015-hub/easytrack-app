import React, { useState, useEffect } from 'react';
import { confirmDialog, notify } from '../../lib/dialogs';

export default function VanLoadManager({
  supabase,
  activeAgents = [],
  productsCatalog = [],
  addToast = () => {}
}) {
  const [selectedAgent, setSelectedAgent] = useState('');
  const [vanLoads, setVanLoads] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showManifest, setShowManifest] = useState(false);
  const [showReconcileModal, setShowReconcileModal] = useState(false);

  // Form states for manual loading
  const [productId, setProductId] = useState('');
  const [loadQty, setLoadQty] = useState('');
  const [batchNo, setBatchNo] = useState('');
  const [expiryDate, setExpiryDate] = useState('');

  // Template creation modal state
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [templateItems, setTemplateItems] = useState([]);

  useEffect(() => {
    loadTemplates();
  }, []);

  useEffect(() => {
    if (selectedAgent) {
      loadVanStock(selectedAgent);
    } else {
      setVanLoads([]);
    }
  }, [selectedAgent]);

  async function loadTemplates() {
    try {
      const { data, error } = await supabase
        .from('van_load_templates')
        .select('*')
        .order('template_name', { ascending: true });
      if (data) setTemplates(data);
    } catch (err) {
      console.error(err);
    }
  }

  async function loadVanStock(agentName) {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('van_loads')
        .select('*')
        .eq('agent_name', agentName)
        .eq('status', 'active');
      if (data) setVanLoads(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleLoadVan(e) {
    e.preventDefault();
    if (!selectedAgent || !productId || !loadQty) {
      return notify('Please select an agent, product, and quantity.');
    }

    const prod = productsCatalog.find(p => p.id === productId);
    const qty = parseInt(loadQty) || 0;
    if (qty <= 0) return notify('Enter a valid load quantity.');

    setIsLoading(true);
    try {
      // 1. Insert into van_loads
      const { error: loadErr } = await supabase.from('van_loads').insert([{
        agent_name: selectedAgent,
        product_id: productId,
        product_name: prod ? prod.name : 'Product',
        loaded_qty: qty,
        sold_qty: 0,
        returned_qty: 0,
        batch_number: batchNo.trim() || `BATCH-${Date.now().toString().slice(-4)}`,
        expiry_date: expiryDate || null,
        date: new Date().toISOString().slice(0, 10),
        status: 'active'
      }]);

      if (loadErr) throw loadErr;

      // 2. Deduct from main warehouse catalog inventory
      if (prod) {
        const newStock = Math.max(0, (prod.inventory_stock || 0) - qty);
        await supabase.from('products').update({ inventory_stock: newStock }).eq('id', productId);
      }

      addToast(`🚚 Loaded ${qty}x ${prod?.name || 'Item'} to ${selectedAgent}'s Van`);
      setLoadQty('');
      setBatchNo('');
      setExpiryDate('');
      loadVanStock(selectedAgent);
    } catch (err) {
      notify('Failed to load van: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleApplyTemplate(template) {
    if (!selectedAgent) return notify('Please select an agent first.');
    if (!(await confirmDialog(`Apply template "${template.template_name}" for ${selectedAgent}?`))) return;

    setIsLoading(true);
    try {
      for (const item of template.items || []) {
        const prod = productsCatalog.find(p => p.id === item.product_id);
        const qty = parseInt(item.default_qty) || 0;
        if (qty > 0 && prod) {
          await supabase.from('van_loads').insert([{
            agent_name: selectedAgent,
            product_id: item.product_id,
            product_name: prod.name,
            loaded_qty: qty,
            sold_qty: 0,
            returned_qty: 0,
            batch_number: `TMPL-${Date.now().toString().slice(-4)}`,
            expiry_date: null,
            date: new Date().toISOString().slice(0, 10),
            status: 'active'
          }]);

          const newStock = Math.max(0, (prod.inventory_stock || 0) - qty);
          await supabase.from('products').update({ inventory_stock: newStock }).eq('id', item.product_id);
        }
      }
      addToast(`🎉 Template "${template.template_name}" loaded to ${selectedAgent}'s Van!`);
      loadVanStock(selectedAgent);
    } catch (err) {
      notify('Template application error: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSaveTemplate() {
    if (!templateName.trim()) return notify('Enter a template name.');
    if (templateItems.length === 0) return notify('Add at least one product item to the template.');

    try {
      const { error } = await supabase.from('van_load_templates').insert([{
        template_name: templateName.trim(),
        items: templateItems
      }]);
      if (error) throw error;
      addToast(`✅ Saved template "${templateName}"!`);
      setShowTemplateModal(false);
      setTemplateName('');
      setTemplateItems([]);
      loadTemplates();
    } catch (err) {
      notify('Failed to save template: ' + err.message);
    }
  }

  async function handleEodUnload() {
    if (!selectedAgent || vanLoads.length === 0) return;
    if (!(await confirmDialog(`Perform End-of-Day Unload for ${selectedAgent}? Remaining van stock will be returned to central warehouse.`))) return;

    setIsLoading(true);
    try {
      for (const item of vanLoads) {
        const remaining = item.loaded_qty - item.sold_qty - item.returned_qty;
        if (remaining > 0 && item.product_id) {
          // Return remaining stock to central warehouse
          const { data: prod } = await supabase.from('products').select('inventory_stock').eq('id', item.product_id).single();
          if (prod) {
            await supabase.from('products').update({ inventory_stock: (prod.inventory_stock || 0) + remaining }).eq('id', item.product_id);
          }
        }
        // Mark load status as reconciled
        await supabase.from('van_loads').update({ status: 'reconciled' }).eq('id', item.id);
      }
      addToast(`📦 End-of-Day Unload complete for ${selectedAgent}. Van stock reconciled.`);
      loadVanStock(selectedAgent);
      setShowReconcileModal(false);
    } catch (err) {
      notify('EOD Unload error: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      
      {/* Top Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            🚚 Delivery Van Load & Dispatch Management
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Load van inventory with batch/expiry precision, print dispatch gate-passes, and audit EOD stock.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedAgent}
            onChange={(e) => setSelectedAgent(e.target.value)}
            className="px-3.5 py-2 text-sm font-semibold rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">-- Select Sales Van / Agent --</option>
            {activeAgents.map((agent) => (
              <option key={agent.id || agent.full_name} value={agent.full_name}>
                🚐 {agent.full_name}
              </option>
            ))}
          </select>

          {selectedAgent && vanLoads.length > 0 && (
            <>
              <button
                onClick={() => setShowManifest(true)}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-all shadow-sm flex items-center gap-1.5"
              >
                📄 Print Gate-Pass
              </button>
              <button
                onClick={() => setShowReconcileModal(true)}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-amber-600 hover:bg-amber-500 text-white transition-all shadow-sm flex items-center gap-1.5"
              >
                ⚖️ EOD Stock Audit
              </button>
            </>
          )}
        </div>
      </div>

      {/* Van Loading Controls & Templates Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Loading Form */}
        <div className="lg:col-span-2 p-5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
            📦 Dispatch Stock to Van
          </h4>

          <form onSubmit={handleLoadVan} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1" htmlFor="fld-vanloadmanager-1">Select Product</label>
              <select id="fld-vanloadmanager-1"
                value={productId}
                onChange={(e) => {
                  setProductId(e.target.value);
                  const prod = productsCatalog.find(p => p.id === e.target.value);
                  if (prod && prod.batch_number) setBatchNo(prod.batch_number);
                  if (prod && prod.expiry_date) setExpiryDate(prod.expiry_date);
                }}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
              >
                <option value="">-- Choose Catalogue Item --</option>
                {productsCatalog.filter(p => p.is_active !== false).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Stock: {p.inventory_stock} | ₹{p.unit_price})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1" htmlFor="fld-vanloadmanager-2">Load Quantity</label>
              <input id="fld-vanloadmanager-2"
                type="number"
                min="1"
                placeholder="e.g. 50"
                value={loadQty}
                onChange={(e) => setLoadQty(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1" htmlFor="fld-vanloadmanager-3">Batch Number (Optional)</label>
              <input id="fld-vanloadmanager-3"
                type="text"
                placeholder="e.g. BATCH-8842"
                value={batchNo}
                onChange={(e) => setBatchNo(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1" htmlFor="fld-vanloadmanager-4">Expiry Date (Optional)</label>
              <input id="fld-vanloadmanager-4"
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                disabled={isLoading || !selectedAgent}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-all shadow-sm disabled:opacity-50"
              >
                {isLoading ? 'Processing Dispatch...' : `🚚 Load Stock into ${selectedAgent || 'Selected Van'}`}
              </button>
            </div>
          </form>
        </div>

        {/* 1-Click Templates Sidebar */}
        <div className="p-5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              ⚡ Loading Templates
            </h4>
            <button
              onClick={() => setShowTemplateModal(true)}
              className="text-xs text-blue-600 hover:text-blue-500 font-bold"
            >
              + Create Template
            </button>
          </div>

          {templates.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No presets saved. Create a template for 1-click morning loading!</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {templates.map((tmpl) => (
                <div key={tmpl.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 block">{tmpl.template_name}</span>
                    <span className="text-[10px] text-slate-400">{tmpl.items?.length || 0} items configured</span>
                  </div>
                  <button
                    onClick={() => handleApplyTemplate(tmpl)}
                    disabled={!selectedAgent}
                    className="px-2.5 py-1 text-[11px] font-bold rounded bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-40"
                  >
                    Load
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Active Van Inventory Table */}
      <div className="p-5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
          📋 Current Van Inventory — {selectedAgent || 'All Active Vans'}
        </h4>

        {vanLoads.length === 0 ? (
          <p className="text-xs text-slate-400 py-8 text-center">
            {selectedAgent ? `No active van inventory loaded for ${selectedAgent}. Use the form above to dispatch stock.` : 'Select a sales van from the dropdown above to view live inventory.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                <tr>
                  <th className="p-3">Product</th>
                  <th className="p-3">Batch Number</th>
                  <th className="p-3">Expiry Date</th>
                  <th className="p-3 text-right">Loaded Qty</th>
                  <th className="p-3 text-right">Sold Qty</th>
                  <th className="p-3 text-right">Returned Qty</th>
                  <th className="p-3 text-right font-bold">Remaining Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {vanLoads.map((item) => {
                  const remaining = item.loaded_qty - item.sold_qty - item.returned_qty;
                  let expiryBadge = null;

                  if (item.expiry_date) {
                    const daysLeft = Math.ceil((new Date(item.expiry_date) - new Date()) / (1000 * 60 * 60 * 24));
                    if (daysLeft <= 15) {
                      expiryBadge = <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 font-bold text-[10px]">🔴 {daysLeft} days (Critical)</span>;
                    } else if (daysLeft <= 30) {
                      expiryBadge = <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 font-bold text-[10px]">🟡 {daysLeft} days</span>;
                    } else {
                      expiryBadge = <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 font-bold text-[10px]">🟢 Fresh</span>;
                    }
                  }

                  return (
                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-750">
                      <td className="p-3 font-semibold text-slate-900 dark:text-white">{item.product_name}</td>
                      <td className="p-3 font-mono text-slate-500">{item.batch_number || '—'}</td>
                      <td className="p-3">{expiryBadge || <span className="text-slate-400">{item.expiry_date || 'N/A'}</span>}</td>
                      <td className="p-3 text-right">{item.loaded_qty}</td>
                      <td className="p-3 text-right text-blue-600 font-medium">{item.sold_qty}</td>
                      <td className="p-3 text-right text-amber-600">{item.returned_qty}</td>
                      <td className="p-3 text-right font-bold text-emerald-600 text-sm">{remaining}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Printable Gate-Pass Manifest */}
      {showManifest && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 w-full max-w-2xl rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-start border-b pb-4">
              <div>
                <h3 className="text-xl font-extrabold tracking-tight">VAN DISPATCH GATE-PASS MANIFEST</h3>
                <p className="text-xs text-slate-500">EasyTrack Warehouse Gate Control • Date: {new Date().toLocaleDateString('en-IN')}</p>
              </div>
              <button onClick={() => setShowManifest(false)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-3 rounded-lg border">
              <div><strong>Driver / Sales Rep:</strong> {selectedAgent}</div>
              <div><strong>Manifest ID:</strong> MNFST-{Date.now().toString().slice(-6)}</div>
              <div><strong>Dispatch Time:</strong> {new Date().toLocaleTimeString('en-IN')}</div>
              <div><strong>Total Line Items:</strong> {vanLoads.length}</div>
            </div>

            <table className="w-full text-xs text-left border-collapse border">
              <thead>
                <tr className="bg-slate-100 border-b text-slate-700 uppercase">
                  <th className="p-2 border">Product Name</th>
                  <th className="p-2 border">Batch No.</th>
                  <th className="p-2 border">Expiry Date</th>
                  <th className="p-2 border text-right">Loaded Qty</th>
                </tr>
              </thead>
              <tbody>
                {vanLoads.map((item) => (
                  <tr key={item.id} className="border-b">
                    <td className="p-2 border font-bold">{item.product_name}</td>
                    <td className="p-2 border font-mono">{item.batch_number || 'N/A'}</td>
                    <td className="p-2 border">{item.expiry_date || 'N/A'}</td>
                    <td className="p-2 border text-right font-bold">{item.loaded_qty}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="grid grid-cols-2 gap-8 pt-8 text-xs text-slate-600 border-t">
              <div className="text-center border-t border-slate-300 pt-2">
                <strong>Warehouse Manager Signature</strong>
              </div>
              <div className="text-center border-t border-slate-300 pt-2">
                <strong>Van Driver Signature ({selectedAgent})</strong>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <button onClick={() => window.print()} className="px-5 py-2 bg-blue-600 text-white font-bold text-xs rounded-lg shadow">
                🖨️ Print Gate-Pass
              </button>
              <button onClick={() => setShowManifest(false)} className="px-4 py-2 bg-slate-200 text-slate-700 font-bold text-xs rounded-lg">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: EOD Stock Audit */}
      {showReconcileModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white w-full max-w-lg rounded-2xl p-6 shadow-2xl space-y-5">
            <div className="flex justify-between items-center border-b dark:border-slate-700 pb-3">
              <h3 className="text-lg font-bold">⚖️ End-of-Day Van Stock Audit</h3>
              <button onClick={() => setShowReconcileModal(false)} className="text-slate-400 hover:text-slate-200 font-bold">✕</button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Audit unsold inventory for <strong>{selectedAgent}</strong>. Unsold items will be returned to the central warehouse catalog.
            </p>

            <div className="space-y-3 max-h-60 overflow-y-auto">
              {vanLoads.map((item) => {
                const remaining = item.loaded_qty - item.sold_qty - item.returned_qty;
                return (
                  <div key={item.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border dark:border-slate-700 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold block">{item.product_name}</span>
                      <span className="text-[10px] text-slate-400">Loaded: {item.loaded_qty} | Sold: {item.sold_qty} | Returns: {item.returned_qty}</span>
                    </div>
                    <span className="font-bold text-emerald-600 text-sm">Return: {remaining} units</span>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t dark:border-slate-700">
              <button onClick={handleEodUnload} className="px-5 py-2.5 bg-emerald-600 text-white font-bold text-xs rounded-lg shadow">
                📦 Complete Unload & Reconcile
              </button>
              <button onClick={() => setShowReconcileModal(false)} className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-lg">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create Preset Template */}
      {showTemplateModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold">⚡ Create Van Loading Preset Template</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1" htmlFor="fld-vanloadmanager-5">Template Name</label>
              <input id="fld-vanloadmanager-5"
                type="text"
                placeholder="e.g. Monday Route Standard"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">Add Items to Preset</label>
              <div className="flex gap-2">
                <select
                  id="tmplProdSelect"
                  className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                >
                  {productsCatalog.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <input
                  type="number"
                  id="tmplQtyInput"
                  placeholder="Qty"
                  defaultValue="20"
                  className="w-20 px-2 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                />
                <button
                  type="button"
                  onClick={() => {
                    const select = document.getElementById('tmplProdSelect');
                    const qtyInput = document.getElementById('tmplQtyInput');
                    const prod = productsCatalog.find(p => p.id === select.value);
                    if (prod && qtyInput.value > 0) {
                      setTemplateItems([...templateItems, { product_id: prod.id, product_name: prod.name, default_qty: parseInt(qtyInput.value) }]);
                    }
                  }}
                  className="px-3 py-1.5 text-xs font-bold rounded bg-blue-600 text-white"
                >
                  Add
                </button>
              </div>

              <div className="max-h-32 overflow-y-auto divide-y dark:divide-slate-700">
                {templateItems.map((item, idx) => (
                  <div key={idx} className="py-1.5 flex justify-between text-xs">
                    <span>{item.product_name}</span>
                    <span className="font-bold">{item.default_qty} units</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t dark:border-slate-700">
              <button onClick={handleSaveTemplate} className="px-4 py-2 bg-emerald-600 text-white font-bold text-xs rounded-lg">
                Save Preset
              </button>
              <button onClick={() => setShowTemplateModal(false)} className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-lg">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
