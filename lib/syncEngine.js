// Drains the offline outbox whenever connectivity looks like it's back.
// Every handler is idempotent on the server (client_ref / upsert), so retrying an item that
// may have partially applied before a crash or a lost response is always safe.
//
// Item types: confirm_delivery | place_order | check_in | attendance | expense

import { getOutbox, updateOutboxItem, removeOutboxItem } from './offlineStore';

export function isNetworkError(err) {
  if (!err) return false;
  if (err instanceof TypeError) return true;
  const msg = (err.message || '').toLowerCase();
  if (/fetch|network|failed to fetch|load failed|ERR_INTERNET_DISCONNECTED/i.test(msg)) return true;
  // A structured Postgrest/DB error always carries a `.code`; anything else
  // that still has a message but no code is treated as network-shaped.
  return !err.code && !!err.message;
}

let syncInProgress = false;

async function authedPost(supabase, url, body) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.access_token) {
    const e = new Error('Session expired — please sign in again'); e.code = 'NO_SESSION'; throw e;
  }
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify(body),
  });
  if (res.ok) return res.json().catch(() => ({}));
  const json = await res.json().catch(() => ({}));
  const e = new Error(json.error || `Request failed (${res.status})`);
  // 5xx and 429 are worth retrying later; 4xx are permanent for this payload.
  e.code = res.status >= 500 || res.status === 429 ? 'HTTP_RETRY' : `HTTP_${res.status}`;
  throw e;
}

const handlers = {
  async confirm_delivery(supabase, item) {
    const { error } = await supabase.rpc('sync_queued_delivery_payment', {
      p_transaction_id: item.transactionId,
      p_client_ref: item.clientRef,
      p_cash_amount: item.cashAmount,
      p_payment_mode: item.paymentMode,
      p_collected_at: item.collectedAt,
    });
    if (error) throw error;
  },

  async place_order(supabase, item) {
    const { error } = await supabase.rpc('place_order', {
      p_shop_id: item.shopId,
      p_items: item.items,
      p_client_ref: item.clientRef,
    });
    if (error) throw error;
  },

  async check_in(supabase, item) {
    await authedPost(supabase, '/api/agent/check-in', { ...item.payload, client_ref: item.clientRef, visited_at: item.queuedAt });
  },

  async attendance(supabase, item) {
    await authedPost(supabase, '/api/agent/mark-present', { date: item.date });
  },

  async expense(supabase, item) {
    let receiptUrl = null;
    if (item.receiptBlob) {
      const ext = (item.receiptName || 'jpg').split('.').pop();
      const path = `receipt-${item.userId}-${item.clientRef}.${ext}`;
      const { error: upErr } = await supabase.storage.from('expense-receipts').upload(path, item.receiptBlob, { upsert: true });
      if (upErr) throw upErr;
      receiptUrl = supabase.storage.from('expense-receipts').getPublicUrl(path).data.publicUrl;
    }
    const row = { ...item.payload, receipt_url: receiptUrl, client_ref: item.clientRef };
    let { error } = await supabase.from('agent_expenses').insert([row]);
    // Migration 022 not applied yet: retry without the idempotency column.
    if (error && /client_ref/.test(error.message || '')) {
      delete row.client_ref;
      ({ error } = await supabase.from('agent_expenses').insert([row]));
    }
    if (error && error.code !== '23505') throw error; // 23505 = already synced
  },
};

async function replayItem(supabase, item) {
  const handler = handlers[item.type || 'confirm_delivery'];
  if (!handler) { const e = new Error(`Unknown queued action: ${item.type}`); e.code = 'UNKNOWN_TYPE'; throw e; }
  return handler(supabase, item);
}

export async function trySyncNow(supabase) {
  if (syncInProgress) return;
  const outbox = (await getOutbox()).sort((a, b) => String(a.queuedAt || a.collectedAt || '').localeCompare(String(b.queuedAt || b.collectedAt || '')));
  if (outbox.length === 0) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

  syncInProgress = true;
  try {
    for (const item of outbox) {
      if (item.status === 'failed') continue;
      // A 'syncing' item older than a minute is a leftover from a tab closed mid-sync.
      if (item.status === 'syncing' && Date.now() - (item.syncStartedAt || 0) < 60000) continue;
      await updateOutboxItem(item.clientRef, { status: 'syncing', syncStartedAt: Date.now() });
      try {
        await replayItem(supabase, item);
        await removeOutboxItem(item.clientRef);
      } catch (err) {
        const network = isNetworkError(err) || err?.code === 'HTTP_RETRY';
        await updateOutboxItem(item.clientRef, {
          // Network trouble: keep it pending and stop the pass (we're offline).
          // Real error: park it as failed so it can't block the rest of the queue.
          status: network ? 'pending' : 'failed',
          attempts: (item.attempts || 0) + 1,
          lastError: err?.message || String(err),
        });
        if (network) break;
      }
    }
  } finally {
    syncInProgress = false;
  }
}

export function startSyncEngine(supabase) {
  const sync = () => trySyncNow(supabase);
  const onVisible = () => { if (document.visibilityState === 'visible') sync(); };

  window.addEventListener('online', sync);
  document.addEventListener('visibilitychange', onVisible);
  const intervalId = setInterval(sync, 20000);
  sync();

  return () => {
    window.removeEventListener('online', sync);
    document.removeEventListener('visibilitychange', onVisible);
    clearInterval(intervalId);
  };
}
