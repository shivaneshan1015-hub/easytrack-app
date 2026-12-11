// EasyTrack-specific offline stores for the agent app: a cache of the agent's
// open bills (for offline browsing) and an outbox queue of actions (delivery
// confirmations, orders, check-ins, attendance, expenses) that couldn't reach Supabase live. Built on lib/idb.js.

import { openDB, getAll, put, del, clear } from './idb';

const DB_NAME = 'easytrack-agent';
const DB_VERSION = 1;
const OPEN_BILLS_STORE = 'openBills';
const OUTBOX_STORE = 'outbox';

let dbPromise = null;

function getDb() {
  if (typeof window === 'undefined' || !window.indexedDB) return null;
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, (db) => {
      if (!db.objectStoreNames.contains(OPEN_BILLS_STORE)) {
        db.createObjectStore(OPEN_BILLS_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(OUTBOX_STORE)) {
        db.createObjectStore(OUTBOX_STORE, { keyPath: 'clientRef' });
      }
    });
  }
  return dbPromise;
}

// ─── Open bills cache ───────────────────────────────────────────────────────

export async function setCachedOpenBills(bills) {
  const db = await getDb();
  if (!db) return;
  await clear(db, OPEN_BILLS_STORE);
  for (const bill of bills) await put(db, OPEN_BILLS_STORE, bill);
}

export async function getCachedOpenBills() {
  const db = await getDb();
  if (!db) return [];
  return getAll(db, OPEN_BILLS_STORE);
}

// ─── Outbox (queued delivery/payment confirmations) ────────────────────────

const outboxListeners = new Set();

async function notifyOutboxListeners() {
  const items = await getOutbox();
  outboxListeners.forEach((cb) => cb(items));
}

export function subscribeOutbox(cb) {
  outboxListeners.add(cb);
  getOutbox().then(cb);
  return () => outboxListeners.delete(cb);
}

// Queue any offline action. `type` is one of:
//   confirm_delivery | place_order | check_in | attendance | expense
export async function enqueueAction(item) {
  return enqueueDeliveryAction({ status: 'pending', attempts: 0, lastError: null, queuedAt: new Date().toISOString(), ...item });
}

export async function enqueueDeliveryAction(item) {
  const db = await getDb();
  if (!db) return;
  await put(db, OUTBOX_STORE, item);
  await notifyOutboxListeners();
}

export async function getOutbox() {
  const db = await getDb();
  if (!db) return [];
  return getAll(db, OUTBOX_STORE);
}

export async function updateOutboxItem(clientRef, patch) {
  const db = await getDb();
  if (!db) return;
  const items = await getAll(db, OUTBOX_STORE);
  const existing = items.find((i) => i.clientRef === clientRef);
  if (!existing) return;
  await put(db, OUTBOX_STORE, { ...existing, ...patch });
  await notifyOutboxListeners();
}

// Items that failed with a real (non-network) error are parked as status 'failed' so they
// don't block the rest of the queue. The agent can retry or discard them from the widget.
export async function retryFailedOutbox() {
  const db = await getDb();
  if (!db) return;
  const items = await getAll(db, OUTBOX_STORE);
  for (const item of items.filter((i) => i.status === 'failed')) {
    await put(db, OUTBOX_STORE, { ...item, status: 'pending', attempts: 0 });
  }
  await notifyOutboxListeners();
}

export async function discardFailedOutbox() {
  const db = await getDb();
  if (!db) return;
  const items = await getAll(db, OUTBOX_STORE);
  for (const item of items.filter((i) => i.status === 'failed')) await del(db, OUTBOX_STORE, item.clientRef);
  await notifyOutboxListeners();
}

export async function removeOutboxItem(clientRef) {
  const db = await getDb();
  if (!db) return;
  await del(db, OUTBOX_STORE, clientRef);
  await notifyOutboxListeners();
}
