export default function MobileDrawerBackdrop({
  setSelectedBillLedger,
  setSelectedOrder,
}) {
  return (
    <div onClick={() => { setSelectedBillLedger(null); setSelectedOrder(null); }} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 198 }} />
  );
}
