export default function UpiQrModal({
  amountReceived,
  matchedOrder,
  ownerCompanyName,
  ownerUpiId,
  setShowUpiQr,
}) {
  return (
    <div role="dialog" aria-modal="true" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
              <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '28px 24px', width: '100%', maxWidth: '340px', textAlign: 'center', boxShadow: '0 24px 60px rgba(0,0,0,0.4)' }}>
                <div style={{ marginBottom: '16px' }}>
                  <p style={{ margin: '0 0 4px', fontSize: '13px', color: '#64748b', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Scan to Pay</p>
                  <p style={{ margin: '0', fontSize: '22px', fontWeight: 'bold', color: '#6d28d9' }}>₹{parseFloat(amountReceived).toLocaleString('en-IN')}</p>
                  {matchedOrder && <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#64748b' }}>{matchedOrder.bill_number}</p>}
                </div>
                <div style={{ backgroundColor: '#f8fafc', borderRadius: '12px', padding: '16px', display: 'inline-block', marginBottom: '16px' }}>
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(`upi://pay?pa=${ownerUpiId}&pn=${encodeURIComponent(ownerCompanyName)}&am=${parseFloat(amountReceived).toFixed(2)}&cu=INR&tn=${matchedOrder?.bill_number || 'Payment'}`)}`}
                    alt="UPI QR Code"
                    width={220}
                    height={220}
                    style={{ display: 'block', borderRadius: '4px' }}
                  />
                </div>
                <p style={{ margin: '0 0 4px', fontSize: '13px', color: '#475569' }}>UPI ID: <strong style={{ color: '#0f172a' }}>{ownerUpiId}</strong></p>
                <p style={{ margin: '0 0 20px', fontSize: '12px', color: '#94a3b8' }}>Works with GPay, PhonePe, Paytm, BHIM</p>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="button" onClick={() => setShowUpiQr(false)}
                    style={{ flex: 1, padding: '12px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
                    ← Back
                  </button>
                  <button type="button" onClick={() => { setShowUpiQr(false); }}
                    style={{ flex: 2, padding: '12px', backgroundColor: '#16a34a', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' }}>
                    ✓ Payment Received
                  </button>
                </div>
              </div>
            </div>
  );
}
