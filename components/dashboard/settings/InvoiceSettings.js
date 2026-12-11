export default function InvoiceSettings({
  handleLetterheadUpload,
  handleLogoUpload,
  handleSaveInvoiceSettings,
  invoiceSettings,
  isMobile,
  isSavingSettings,
  isSendingTestEmail,
  isUploadingLetterhead,
  isUploadingLogo,
  letterheadUrl,
  setInvoiceSettings,
  setIsSendingTestEmail,
  setSmtpTestEmail,
  setSmtpTestResult,
  settingsSaved,
  smtpTestEmail,
  smtpTestResult,
  supabase,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', maxWidth: '800px' }}>

                            {/* Template Mode Selector */}
                            <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '30px' }}>
                              <h3 style={{ margin: '0 0 8px 0', fontSize: '18px' }}>Choose Invoice Style</h3>
                              <p style={{ margin: '0 0 20px 0', fontSize: '13px', color: '#64748b' }}>Select how your invoice will look when printed.</p>
                              <div style={{ display: 'flex', gap: '16px', flexDirection: isMobile ? 'column' : 'row' }}>
                                <div
                                  onClick={() => setInvoiceSettings({ ...invoiceSettings, template_mode: 'custom' })}
                                  style={{ flex: 1, padding: '20px', borderRadius: '8px', border: `2px solid ${invoiceSettings.template_mode === 'custom' ? '#2563eb' : '#e2e8f0'}`, cursor: 'pointer', backgroundColor: invoiceSettings.template_mode === 'custom' ? '#eff6ff' : '#ffffff', transition: 'all 0.2s' }}
                                >
                                  <div style={{ fontSize: '28px', marginBottom: '8px' }}>🎨</div>
                                  <h4 style={{ margin: '0 0 6px 0', fontSize: '15px', color: invoiceSettings.template_mode === 'custom' ? '#1d4ed8' : '#0f172a' }}>Option B — Create My Own</h4>
                                  <p style={{ margin: '0', fontSize: '12px', color: '#64748b' }}>Fill in your company details. We generate a professional invoice automatically.</p>
                                </div>
                                <div
                                  onClick={() => setInvoiceSettings({ ...invoiceSettings, template_mode: 'upload' })}
                                  style={{ flex: 1, padding: '20px', borderRadius: '8px', border: `2px solid ${invoiceSettings.template_mode === 'upload' ? '#2563eb' : '#e2e8f0'}`, cursor: 'pointer', backgroundColor: invoiceSettings.template_mode === 'upload' ? '#eff6ff' : '#ffffff', transition: 'all 0.2s' }}
                                >
                                  <div style={{ fontSize: '28px', marginBottom: '8px' }}>📄</div>
                                  <h4 style={{ margin: '0 0 6px 0', fontSize: '15px', color: invoiceSettings.template_mode === 'upload' ? '#1d4ed8' : '#0f172a' }}>Option A — Upload Letterhead</h4>
                                  <p style={{ margin: '0', fontSize: '12px', color: '#64748b' }}>Upload your own company letterhead image. Invoice data prints on top of it.</p>
                                </div>
                              </div>
                            </div>

                            {/* Option B — Custom Details */}
                            {invoiceSettings.template_mode === 'custom' && (
                              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '30px' }}>
                                <h3 style={{ margin: '0 0 6px 0', fontSize: '18px' }}>Company Details</h3>
                                <p style={{ margin: '0 0 24px 0', fontSize: '13px', color: '#64748b' }}>These details will appear on every printed invoice.</p>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

                                  {/* Logo Upload */}
                                  <div>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '8px' }}>Company Logo (optional)</label>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                      {invoiceSettings.logo_url && invoiceSettings.template_mode === 'custom' && (
                                        <img src={invoiceSettings.logo_url} alt="Logo" style={{ height: '50px', objectFit: 'contain', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '4px' }} />
                                      )}
                                      <label style={{ padding: '10px 20px', backgroundColor: '#f1f5f9', border: '1.5px dashed #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '500', color: '#475569' }}>
                                        {isUploadingLogo ? '⏳ Uploading...' : '📁 Upload Logo (PNG/JPG/SVG)'}
                                        <input type="file" accept="image/png,image/jpeg,image/jpg,image/svg+xml" onChange={handleLogoUpload} style={{ display: 'none' }} />
                                      </label>
                                    </div>
                                  </div>

                                  <div>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }} htmlFor="fld-dashboard-14">Company Name</label>
                                    <input id="fld-dashboard-14" type="text" value={invoiceSettings.company_name || ''} onChange={(e) => setInvoiceSettings({ ...invoiceSettings, company_name: e.target.value })}
                                      placeholder="e.g. Sri Murugan Distributors"
                                      style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }} />
                                  </div>

                                  <div>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }} htmlFor="fld-dashboard-15">Address</label>
                                    <textarea id="fld-dashboard-15" value={invoiceSettings.address || ''} onChange={(e) => setInvoiceSettings({ ...invoiceSettings, address: e.target.value })}
                                      placeholder="e.g. 45, Main Road, Madurai - 625001, Tamil Nadu"
                                      rows={2}
                                      style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box', resize: 'vertical', fontFamily: 'sans-serif' }} />
                                  </div>

                                  <div style={{ display: 'flex', gap: '16px' }}>
                                    <div style={{ flex: 1 }}>
                                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }} htmlFor="fld-dashboard-16">Phone Number</label>
                                      <input id="fld-dashboard-16" type="tel" value={invoiceSettings.phone || ''} onChange={(e) => setInvoiceSettings({ ...invoiceSettings, phone: e.target.value })}
                                        placeholder="9876543210"
                                        style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }} />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }} htmlFor="fld-dashboard-17">GST Number (optional)</label>
                                      <input id="fld-dashboard-17" type="text" value={invoiceSettings.gst_number || ''} onChange={(e) => setInvoiceSettings({ ...invoiceSettings, gst_number: e.target.value })}
                                        placeholder="33XXXXX1234X1ZX"
                                        style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }} />
                                    </div>
                                  </div>

                                  <div>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }} htmlFor="fld-dashboard-18">UPI ID <span style={{ fontWeight: 'normal', color: '#64748b' }}>(for QR payments)</span></label>
                                    <input id="fld-dashboard-18" type="text" value={invoiceSettings.upi_id || ''} onChange={(e) => setInvoiceSettings({ ...invoiceSettings, upi_id: e.target.value })}
                                      placeholder="e.g. 9876543210@okicici or name@upi"
                                      style={{ width: '100%', padding: '10px 14px', border: `1.5px solid ${invoiceSettings.upi_id ? '#16a34a' : '#cbd5e1'}`, borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }} />
                                    {invoiceSettings.upi_id && (
                                      <p style={{ margin: '6px 0 0', fontSize: '12px', color: '#16a34a' }}>✅ Agents will see a UPI QR code when collecting payments</p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Option A — Upload Letterhead */}
                            {invoiceSettings.template_mode === 'upload' && (
                              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '30px' }}>
                                <h3 style={{ margin: '0 0 6px 0', fontSize: '18px' }}>Upload Your Letterhead</h3>
                                <p style={{ margin: '0 0 24px 0', fontSize: '13px', color: '#64748b' }}>Upload your company letterhead as an image (PNG/JPG). Invoice data will be printed over it. Recommended size: A4 (2480 x 3508 px).</p>

                                <label style={{ display: 'block', padding: '30px', backgroundColor: '#f8fafc', border: '2px dashed #cbd5e1', borderRadius: '8px', cursor: 'pointer', textAlign: 'center' }}>
                                  {isUploadingLetterhead ? (
                                    <p style={{ margin: '0', color: '#64748b', fontSize: '14px' }}>⏳ Uploading...</p>
                                  ) : letterheadUrl ? (
                                    <div>
                                      <img src={letterheadUrl} alt="Letterhead Preview" style={{ maxHeight: '200px', maxWidth: '100%', objectFit: 'contain', borderRadius: '4px', marginBottom: '12px' }} />
                                      <p style={{ margin: '0', fontSize: '12px', color: '#16a34a', fontWeight: 'bold' }}>✅ Letterhead uploaded — click to replace</p>
                                    </div>
                                  ) : (
                                    <div>
                                      <p style={{ margin: '0 0 8px 0', fontSize: '32px' }}>📄</p>
                                      <p style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: 'bold', color: '#475569' }}>Click to upload letterhead</p>
                                      <p style={{ margin: '0', fontSize: '12px', color: '#94a3b8' }}>PNG or JPG — max 50MB</p>
                                    </div>
                                  )}
                                  <input type="file" accept="image/png,image/jpeg,image/jpg" onChange={handleLetterheadUpload} style={{ display: 'none' }} />
                                </label>

                                {letterheadUrl && (
                                  <div style={{ marginTop: '16px', padding: '12px 16px', backgroundColor: '#fffbeb', border: '1px solid #fbbf24', borderRadius: '6px', fontSize: '13px', color: '#92400e' }}>
                                    ⚠️ When printing, your letterhead will appear as a background. Make sure your letterhead has enough white space for the invoice data to be readable.
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Save Button */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                              <button onClick={handleSaveInvoiceSettings} disabled={isSavingSettings}
                                style={{ padding: '14px 32px', backgroundColor: '#0f172a', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '15px', cursor: isSavingSettings ? 'not-allowed' : 'pointer', opacity: isSavingSettings ? 0.7 : 1 }}>
                                {isSavingSettings ? 'Saving...' : '💾 Save Invoice Settings'}
                              </button>
                              {settingsSaved && (
                                <span style={{ fontSize: '14px', color: settingsSaved.includes('✅') ? '#16a34a' : '#dc2626', fontWeight: '500' }}>{settingsSaved}</span>
                              )}
                            </div>

                            {/* SMTP / Email */}
                            <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '30px' }}>
                              <h3 style={{ margin: '0 0 6px 0', fontSize: '18px' }}>📧 Email Settings</h3>
                              <p style={{ margin: '0 0 20px 0', fontSize: '13px', color: '#64748b' }}>
                                To enable emailing invoices, set <code style={{ backgroundColor: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', fontSize: '12px' }}>SMTP_HOST</code>, <code style={{ backgroundColor: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', fontSize: '12px' }}>SMTP_USER</code>, <code style={{ backgroundColor: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', fontSize: '12px' }}>SMTP_PASS</code>, and <code style={{ backgroundColor: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', fontSize: '12px' }}>SMTP_FROM</code> in your <strong>.env.local</strong> file and restart the server. Gmail works out of the box with an App Password.
                              </p>
                              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                                <div style={{ flex: 1, minWidth: '240px' }}>
                                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }} htmlFor="fld-dashboard-19">Send a test email to</label>
                                  <input id="fld-dashboard-19"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={smtpTestEmail}
                                    onChange={e => { setSmtpTestEmail(e.target.value); setSmtpTestResult(''); }}
                                    style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }}
                                  />
                                </div>
                                <button
                                  disabled={isSendingTestEmail || !smtpTestEmail.trim()}
                                  onClick={async () => {
                                    setIsSendingTestEmail(true);
                                    setSmtpTestResult('');
                                    try {
                                      const { data: { session } } = await supabase.auth.getSession();
                                      const res = await fetch('/api/email/test', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token || ''}` },
                                        body: JSON.stringify({ testEmail: smtpTestEmail.trim() }),
                                      });
                                      const data = await res.json();
                                      if (!res.ok) throw new Error(data.error);
                                      setSmtpTestResult('✅ Test email sent! Check your inbox.');
                                    } catch (err) {
                                      setSmtpTestResult('❌ ' + err.message);
                                    } finally {
                                      setIsSendingTestEmail(false);
                                    }
                                  }}
                                  style={{ padding: '10px 22px', backgroundColor: isSendingTestEmail ? '#94a3b8' : '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: isSendingTestEmail ? 'not-allowed' : 'pointer', height: '42px', whiteSpace: 'nowrap' }}
                                >
                                  {isSendingTestEmail ? 'Sending...' : '📤 Send Test'}
                                </button>
                              </div>
                              {smtpTestResult && (
                                <p style={{ margin: '12px 0 0', fontSize: '13px', fontWeight: '500', color: smtpTestResult.includes('✅') ? '#16a34a' : '#dc2626' }}>
                                  {smtpTestResult}
                                </p>
                              )}
                            </div>

                            {/* Live Preview */}
                            <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '30px' }}>
                              <h3 style={{ margin: '0 0 20px 0', fontSize: '16px', color: '#475569' }}>🔍 Invoice Preview</h3>
                              <div style={{ border: '1px solid #e2e8f0', borderRadius: '6px', padding: '30px', backgroundColor: '#fafafa', fontSize: '12px', fontFamily: 'Arial, sans-serif' }}>
                                {invoiceSettings.template_mode === 'upload' && letterheadUrl ? (
                                  <div style={{ position: 'relative' }}>
                                    <img src={letterheadUrl} alt="Letterhead" style={{ width: '100%', opacity: 0.3, borderRadius: '4px' }} />
                                    <div style={{ position: 'absolute', top: '20px', left: '20px', right: '20px' }}>
                                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                                        <div><strong style={{ fontSize: '14px' }}>DELIVERY INVOICE</strong></div>
                                        <div style={{ textAlign: 'right', fontSize: '11px' }}><div>Bill No: ET-2026-482931-847</div><div>Date: {new Date().toLocaleDateString('en-IN')}</div></div>
                                      </div>
                                      <div style={{ fontSize: '11px', color: '#333' }}>Bill To: [Shop Name] | Agent: [Agent Name]</div>
                                      <div style={{ marginTop: '10px', fontSize: '10px', color: '#555' }}>Products and amounts will appear here...</div>
                                    </div>
                                  </div>
                                ) : (
                                  <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #0f172a', paddingBottom: '12px', marginBottom: '16px' }}>
                                      <div>
                                        {invoiceSettings.logo_url && <img src={invoiceSettings.logo_url} alt="Logo" style={{ height: '36px', objectFit: 'contain', marginBottom: '6px', display: 'block' }} />}
                                        <strong style={{ fontSize: '14px' }}>{invoiceSettings.company_name || 'Your Company Name'}</strong>
                                        <div style={{ color: '#555', fontSize: '11px', marginTop: '2px' }}>{invoiceSettings.address || 'Your Address'}</div>
                                        {invoiceSettings.phone && <div style={{ color: '#555', fontSize: '11px' }}>📞 {invoiceSettings.phone}</div>}
                                        {invoiceSettings.gst_number && <div style={{ color: '#555', fontSize: '11px' }}>GST: {invoiceSettings.gst_number}</div>}
                                      </div>
                                      <div style={{ textAlign: 'right' }}>
                                        <div style={{ backgroundColor: '#0f172a', color: '#fff', padding: '4px 10px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', marginBottom: '6px', display: 'inline-block' }}>DELIVERY INVOICE</div>
                                        <div style={{ fontSize: '11px' }}>Bill No: ET-2026-482931-847</div>
                                        <div style={{ fontSize: '11px', color: '#555' }}>Date: {new Date().toLocaleDateString('en-IN')}</div>
                                      </div>
                                    </div>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                                      <thead><tr style={{ backgroundColor: '#0f172a', color: '#fff' }}>
                                        <th style={{ padding: '6px 8px', textAlign: 'left' }}>Product</th>
                                        <th style={{ padding: '6px 8px', textAlign: 'right' }}>Rate</th>
                                        <th style={{ padding: '6px 8px', textAlign: 'center' }}>Qty</th>
                                        <th style={{ padding: '6px 8px', textAlign: 'right' }}>Amount</th>
                                      </tr></thead>
                                      <tbody>
                                        <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                                          <td style={{ padding: '6px 8px' }}>Sample Product A</td>
                                          <td style={{ padding: '6px 8px', textAlign: 'right' }}>₹100.00</td>
                                          <td style={{ padding: '6px 8px', textAlign: 'center' }}>10 boxes</td>
                                          <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 'bold' }}>₹1,000.00</td>
                                        </tr>
                                      </tbody>
                                    </table>
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                                      <div style={{ backgroundColor: '#0f172a', color: '#fff', padding: '8px 16px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>Grand Total: ₹1,000.00</div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
  );
}
