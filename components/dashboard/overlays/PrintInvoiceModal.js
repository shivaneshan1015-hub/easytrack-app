export default function PrintInvoiceModal({
  invoiceSettings,
  selectedPrintInvoice,
}) {
  return (
    <div className="print-only-container" style={{ fontFamily: "'Arial', sans-serif", padding: '40px', color: '#000000', backgroundColor: '#ffffff', position: 'relative' }}>

              {/* Letterhead background if upload mode */}
              {invoiceSettings.template_mode === 'upload' && invoiceSettings.logo_url && (
                <img src={invoiceSettings.logo_url} alt="Letterhead"
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.15, zIndex: 0 }} />
              )}

              <div style={{ position: 'relative', zIndex: 1 }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '30px', paddingBottom: '20px', borderBottom: '3px solid #0f172a' }}>
                  <div>
                    {invoiceSettings.template_mode === 'custom' && invoiceSettings.logo_url && (
                      <img src={invoiceSettings.logo_url} alt="Logo" style={{ height: '50px', objectFit: 'contain', marginBottom: '8px', display: 'block' }} />
                    )}
                    <h1 style={{ margin: '0 0 4px 0', fontSize: '24px', fontWeight: 'bold', color: '#0f172a' }}>
                      {invoiceSettings.company_name || 'EASYTRACK DISTRIBUTORS'}
                    </h1>
                    <p style={{ margin: '0', fontSize: '12px', color: '#475569' }}>{invoiceSettings.address || 'Madurai, Tamil Nadu, India'}</p>
                    {invoiceSettings.phone && <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#475569' }}>📞 {invoiceSettings.phone}</p>}
                    {invoiceSettings.gst_number && <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#475569' }}>GST: {invoiceSettings.gst_number}</p>}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ backgroundColor: '#0f172a', color: '#ffffff', padding: '8px 16px', borderRadius: '6px', marginBottom: '8px', display: 'inline-block' }}>
                      <span style={{ fontSize: '13px', fontWeight: 'bold', letterSpacing: '1px' }}>DELIVERY INVOICE</span>
                    </div>
                    <p style={{ margin: '0', fontSize: '13px' }}><strong>Bill No:</strong> {selectedPrintInvoice.bill_number}</p>
                    <p style={{ margin: '3px 0 0 0', fontSize: '12px', color: '#475569' }}>
                      <strong>Date:</strong> {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                </div>

                {/* Bill To */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', gap: '40px' }}>
                  <div style={{ flex: 1, backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', borderLeft: '4px solid #0f172a' }}>
                    <p style={{ margin: '0 0 6px 0', fontSize: '11px', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Bill To</p>
                    <p style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: 'bold', color: '#0f172a' }}>{selectedPrintInvoice.shops?.name || 'Retail Store'}</p>
                    {selectedPrintInvoice.shops?.phone_number && <p style={{ margin: '0', fontSize: '13px', color: '#475569' }}>📞 {selectedPrintInvoice.shops.phone_number}</p>}
                  </div>
                  <div style={{ flex: 1, backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', borderLeft: '4px solid #64748b' }}>
                    <p style={{ margin: '0 0 6px 0', fontSize: '11px', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Delivery Info</p>
                    <p style={{ margin: '0 0 4px 0', fontSize: '13px' }}><strong>Agent:</strong> {selectedPrintInvoice.employee_name || 'Field Agent'}</p>
                    <p style={{ margin: '0', fontSize: '13px' }}><strong>Status:</strong> Delivered</p>
                  </div>
                </div>

                {/* Products Table */}
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#0f172a', color: '#ffffff' }}>
                      <th style={{ padding: '12px 10px', textAlign: 'left' }}>S.No</th>
                      <th style={{ padding: '12px 10px', textAlign: 'left' }}>Product Name</th>
                      <th style={{ padding: '12px 10px', textAlign: 'right' }}>Unit Rate (₹)</th>
                      <th style={{ padding: '12px 10px', textAlign: 'center' }}>Quantity</th>
                      <th style={{ padding: '12px 10px', textAlign: 'right' }}>Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedPrintInvoice.items?.map((line, idx) => (
                      <tr key={idx} style={{ backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '12px 10px', color: '#64748b' }}>{idx + 1}</td>
                        <td style={{ padding: '12px 10px', fontWeight: '600' }}>{line.products?.name}</td>
                        <td style={{ padding: '12px 10px', textAlign: 'right', color: '#475569' }}>{(line.quantity > 0 ? line.total_price / line.quantity : (line.products?.unit_price || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                        <td style={{ padding: '12px 10px', textAlign: 'center', fontWeight: 'bold' }}>{line.quantity} boxes</td>
                        <td style={{ padding: '12px 10px', textAlign: 'right', fontWeight: 'bold' }}>{parseFloat(line.total_price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Totals */}
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <div style={{ width: '320px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid #e2e8f0', fontSize: '13px' }}>
                      <span style={{ color: '#475569' }}>Subtotal</span>
                      <span>₹{parseFloat(selectedPrintInvoice.bill_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid #e2e8f0', fontSize: '13px' }}>
                      <span style={{ color: '#475569' }}>GST / Tax</span>
                      <span style={{ color: '#64748b' }}>₹0.00</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 10px', backgroundColor: '#0f172a', color: '#fff', fontSize: '16px', fontWeight: 'bold', borderRadius: '0 0 6px 6px' }}>
                      <span>Grand Total</span>
                      <span>₹{parseFloat(selectedPrintInvoice.bill_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div style={{ marginTop: '50px', paddingTop: '20px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <div>
                    <p style={{ margin: '0', fontSize: '11px', color: '#94a3b8' }}>* Computer generated invoice. No signature required.</p>
                    <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#475569', fontWeight: 'bold' }}>Thank you for your business!</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ borderTop: '1px solid #0f172a', paddingTop: '8px', width: '160px' }}>
                      <p style={{ margin: '0', fontSize: '11px', color: '#64748b', textAlign: 'center' }}>Authorized Signature</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
  );
}
