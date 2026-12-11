import { useEffect, useRef, useState } from 'react';
import { subscribeDialogs } from '../../lib/dialogs';

const TOAST_STYLES = {
  success: { bg: '#dcfce7', border: '#16a34a', color: '#14532d' },
  error: { bg: '#fee2e2', border: '#dc2626', color: '#7f1d1d' },
  info: { bg: '#e0f2fe', border: '#0284c7', color: '#0c4a6e' },
};

export default function DialogHost() {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);
  const confirmBtnRef = useRef(null);
  const cancelBtnRef = useRef(null);
  const returnFocusRef = useRef(null);
  const queueRef = useRef([]);

  const dismissToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const openNext = () => {
    const next = queueRef.current.shift() || null;
    if (next) returnFocusRef.current = document.activeElement;
    setDialog(next);
  };

  useEffect(() => subscribeDialogs((event) => {
    if (event.kind === 'toast') {
      setToasts((prev) => [...prev.slice(-3), event]);
      setTimeout(() => dismissToast(event.id), event.type === 'error' ? 8000 : 5000);
    } else if (event.kind === 'confirm') {
      setDialog((current) => {
        if (current) { queueRef.current.push(event); return current; }
        returnFocusRef.current = document.activeElement;
        return event;
      });
    }
  }), []);

  const close = (result) => {
    dialog?.resolve(result);
    setDialog(null);
    const el = returnFocusRef.current;
    if (el && typeof el.focus === 'function') setTimeout(() => el.focus(), 0);
    setTimeout(openNext, 0);
  };

  useEffect(() => {
    if (!dialog) return;
    // Safe default focus: the non-destructive button
    (cancelBtnRef.current || confirmBtnRef.current)?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(false); }
      if (e.key === 'Tab') {
        const els = [cancelBtnRef.current, confirmBtnRef.current].filter(Boolean);
        if (!els.length) return;
        const idx = els.indexOf(document.activeElement);
        e.preventDefault();
        els[(idx + (e.shiftKey ? els.length - 1 : 1)) % els.length].focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialog]);

  return (
    <>
      <div
        aria-live="polite"
        aria-atomic="false"
        style={{ position: 'fixed', top: 16, right: 16, left: 16, zIndex: 100000, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, pointerEvents: 'none' }}
      >
        {toasts.map((t) => {
          const s = TOAST_STYLES[t.type] || TOAST_STYLES.info;
          return (
            <div
              key={t.id}
              role={t.type === 'error' ? 'alert' : 'status'}
              style={{ pointerEvents: 'auto', maxWidth: 420, width: '100%', background: s.bg, color: s.color, border: `1px solid ${s.border}`, borderLeft: `5px solid ${s.border}`, borderRadius: 8, padding: '12px 14px', boxShadow: '0 8px 24px rgba(0,0,0,0.15)', display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 14, whiteSpace: 'pre-line' }}
            >
              <span style={{ flex: 1 }}>{t.message}</span>
              <button type="button" aria-label="Dismiss notification" onClick={() => dismissToast(t.id)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: 18, lineHeight: 1, padding: 0 }}>×</button>
            </div>
          );
        })}
      </div>

      {dialog && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', zIndex: 100001, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) close(false); }}
        >
          <div role="alertdialog" aria-modal="true" aria-labelledby="dlg-msg" style={{ background: '#fff', borderRadius: 12, padding: 20, maxWidth: 420, width: '100%', boxShadow: '0 20px 50px rgba(0,0,0,0.3)' }}>
            <p id="dlg-msg" style={{ margin: '0 0 18px', color: '#0f172a', fontSize: 15, lineHeight: 1.5, whiteSpace: 'pre-line' }}>{dialog.message}</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button ref={cancelBtnRef} type="button" onClick={() => close(false)} style={{ padding: '10px 16px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', color: '#0f172a', fontWeight: 600, cursor: 'pointer' }}>{dialog.cancelLabel}</button>
              <button ref={confirmBtnRef} type="button" onClick={() => close(true)} style={{ padding: '10px 16px', borderRadius: 8, border: 'none', background: dialog.danger ? '#dc2626' : '#16a34a', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>{dialog.confirmLabel}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
