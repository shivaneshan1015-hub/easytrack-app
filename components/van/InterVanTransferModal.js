import React, { useState, useEffect } from 'react';
import { notify } from '../../lib/dialogs';

export default function InterVanTransferModal({
  supabase,
  currentAgentName,
  activeAgents = [],
  vanLoads = [],
  onClose = () => {},
  addToast = () => {}
}) {
  const [targetAgent, setTargetAgent] = useState('');
  const [selectedLoadId, setSelectedLoadId] = useState('');
  const [transferQty, setTransferQty] = useState('');
  const [pendingTransfers, setPendingTransfers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadIncomingTransfers();
  }, [currentAgentName]);

  async function loadIncomingTransfers() {
    try {
      const { data } = await supabase
        .from('van_transfers')
        .select('*')
        .eq('to_agent', currentAgentName)
        .eq('status', 'pending');
      if (data) setPendingTransfers(data);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleSendTransfer(e) {
    e.preventDefault();
    if (!targetAgent || !selectedLoadId || !transferQty) {
      return notify('Please select a target agent, product item, and transfer quantity.');
    }

    const loadItem = vanLoads.find(v => v.id === selectedLoadId);
    const availableQty = loadItem ? (loadItem.loaded_qty - loadItem.sold_qty - loadItem.returned_qty) : 0;
    const qty = parseInt(transferQty) || 0;

    if (qty <= 0 || qty > availableQty) {
      return notify(`Enter a quantity between 1 and ${availableQty}.`);
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.from('van_transfers').insert([{
        from_agent: currentAgentName,
        to_agent: targetAgent,
        product_id: loadItem.product_id,
        product_name: loadItem.product_name,
        batch_number: loadItem.batch_number,
        expiry_date: loadItem.expiry_date,
        quantity: qty,
        status: 'pending'
      }]);

      if (error) throw error;

      addToast(`📨 Sent transfer request of ${qty}x ${loadItem.product_name} to ${targetAgent}`);
      setTransferQty('');
      setTargetAgent('');
      onClose();
    } catch (err) {
      notify('Transfer request failed: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleAcceptTransfer(transfer) {
    setIsLoading(true);
    try {
      // 1. Add item to recipient van_loads
      await supabase.from('van_loads').insert([{
        agent_name: currentAgentName,
        product_id: transfer.product_id,
        product_name: transfer.product_name,
        loaded_qty: transfer.quantity,
        sold_qty: 0,
        returned_qty: 0,
        batch_number: transfer.batch_number,
        expiry_date: transfer.expiry_date,
        date: new Date().toISOString().slice(0, 10),
        status: 'active'
      }]);

      // 2. Deduct item from sender van_loads
      const { data: senderLoads } = await supabase
        .from('van_loads')
        .select('*')
        .eq('agent_name', transfer.from_agent)
        .eq('product_id', transfer.product_id)
        .eq('status', 'active');

      if (senderLoads && senderLoads.length > 0) {
        const senderItem = senderLoads[0];
        const newLoaded = Math.max(0, senderItem.loaded_qty - transfer.quantity);
        await supabase.from('van_loads').update({ loaded_qty: newLoaded }).eq('id', senderItem.id);
      }

      // 3. Mark transfer status accepted
      await supabase.from('van_transfers').update({ status: 'accepted' }).eq('id', transfer.id);

      addToast(`✅ Accepted ${transfer.quantity}x ${transfer.product_name} from ${transfer.from_agent}`);
      loadIncomingTransfers();
      onClose();
    } catch (err) {
      notify('Error accepting transfer: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white w-full max-w-lg rounded-2xl p-6 shadow-2xl space-y-6">
        
        <div className="flex justify-between items-center border-b dark:border-slate-700 pb-3">
          <h3 className="text-lg font-bold flex items-center gap-2">
            🔄 Inter-Van Stock Transfer
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 font-bold">✕</button>
        </div>

        {/* Incoming Transfer Requests Alert */}
        {pendingTransfers.length > 0 && (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-3">
            <span className="text-xs font-bold text-amber-500 uppercase tracking-wider block">
              🔔 Incoming Transfer Requests ({pendingTransfers.length})
            </span>
            {pendingTransfers.map((t) => (
              <div key={t.id} className="flex items-center justify-between text-xs bg-white dark:bg-slate-900 p-2.5 rounded-lg border">
                <div>
                  <strong className="block text-slate-800 dark:text-slate-200">{t.quantity}x {t.product_name}</strong>
                  <span className="text-[10px] text-slate-400">From: {t.from_agent}</span>
                </div>
                <button
                  onClick={() => handleAcceptTransfer(t)}
                  disabled={isLoading}
                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-[11px]"
                >
                  Accept Stock
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Send Stock Transfer Form */}
        <form onSubmit={handleSendTransfer} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1" htmlFor="fld-intervantransfermodal-1">Transfer To Agent</label>
            <select id="fld-intervantransfermodal-1"
              value={targetAgent}
              onChange={(e) => setTargetAgent(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
            >
              <option value="">-- Choose Nearby Van Agent --</option>
              {activeAgents.filter(a => a.full_name !== currentAgentName).map(a => (
                <option key={a.id || a.full_name} value={a.full_name}>
                  🚐 {a.full_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1" htmlFor="fld-intervantransfermodal-2">Select Item from Your Van</label>
            <select id="fld-intervantransfermodal-2"
              value={selectedLoadId}
              onChange={(e) => setSelectedLoadId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
            >
              <option value="">-- Select Van Inventory Item --</option>
              {vanLoads.map(v => {
                const rem = v.loaded_qty - v.sold_qty - v.returned_qty;
                return (
                  <option key={v.id} value={v.id}>
                    {v.product_name} (Avail: {rem} units | Batch: {v.batch_number || 'N/A'})
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1" htmlFor="fld-intervantransfermodal-3">Quantity to Transfer</label>
            <input id="fld-intervantransfermodal-3"
              type="number"
              min="1"
              placeholder="e.g. 15"
              value={transferQty}
              onChange={(e) => setTransferQty(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t dark:border-slate-700">
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg shadow disabled:opacity-50"
            >
              {isLoading ? 'Sending Request...' : '📨 Send Transfer Request'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-lg"
            >
              Close
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
