// Non-blocking replacements for window.alert / window.confirm.
// notify(message)            -> toast (auto-typed: success / error / info)
// confirmDialog(message,opt) -> Promise<boolean>, rendered by <DialogHost /> (mounted in _app.js)

const listeners = new Set();

export function subscribeDialogs(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit(event) {
  listeners.forEach((fn) => fn(event));
}

function inferType(message) {
  const m = String(message || '');
  if (/^\s*(✅|✓)/.test(m)) return 'success';
  if (/^\s*(❌|⚠️|⚠)/.test(m) || /\b(fail|failed|error|invalid|cannot|could not|couldn't|not allowed|blocked|exceed)/i.test(m)) return 'error';
  return 'info';
}

export function notify(message, type) {
  if (typeof window === 'undefined') return;
  emit({ kind: 'toast', id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, message: String(message ?? ''), type: type || inferType(message) });
}

export function confirmDialog(message, { confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false } = {}) {
  if (typeof window === 'undefined') return Promise.resolve(false);
  return new Promise((resolve) => {
    emit({ kind: 'confirm', id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, message: String(message ?? ''), confirmLabel, cancelLabel, danger, resolve });
  });
}
