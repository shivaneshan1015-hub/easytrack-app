import { useState } from 'react';
import { notify } from '../../lib/dialogs';

export default function useInvoiceSettings({ profile, setIsLoading, supabase }) {
  const [invoiceSettings, setInvoiceSettings] = useState({
      company_name: 'EasyTrack Distributors',
      address: 'Madurai, Tamil Nadu, India',
      phone: '',
      gst_number: '',
      upi_id: '',
      logo_url: '',
      template_mode: 'custom'
    });

  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const [settingsSaved, setSettingsSaved] = useState('');

  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  const [isUploadingLetterhead, setIsUploadingLetterhead] = useState(false);

  const [letterheadUrl, setLetterheadUrl] = useState('');

  const [smtpTestEmail, setSmtpTestEmail] = useState('');

  const [isSendingTestEmail, setIsSendingTestEmail] = useState(false);

  const [smtpTestResult, setSmtpTestResult] = useState('');

  async function loadInvoiceSettings() {
      setIsLoading(true);
      const { data } = await supabase.from('invoice_settings')
        .select('*').eq('owner_id', profile?.id ?? '').maybeSingle();
      if (data) {
        setInvoiceSettings(data);
        if (data.template_mode === 'upload' && data.logo_url) setLetterheadUrl(data.logo_url);
      }
      setIsLoading(false);
    }

  const handleSaveInvoiceSettings = async () => {
      setIsSavingSettings(true);
      setSettingsSaved('');
      try {
        const payload = { ...invoiceSettings, owner_id: profile?.id, updated_at: new Date().toISOString() };
        const { data: existing } = await supabase.from('invoice_settings').select('id').eq('owner_id', profile?.id).maybeSingle();
        if (existing) {
          await supabase.from('invoice_settings').update(payload).eq('owner_id', profile?.id);
        } else {
          await supabase.from('invoice_settings').insert([payload]);
        }
        setSettingsSaved('✅ Settings saved successfully!');
      } catch (err) {
        setSettingsSaved('❌ Failed to save: ' + err.message);
      } finally { setIsSavingSettings(false); }
    };

  const handleLogoUpload = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      if (!['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'].includes(file.type)) {
        return notify('Only PNG, JPG, or SVG images allowed for logo.');
      }
      setIsUploadingLogo(true);
      const fileName = `logo-${profile?.id}-${Date.now()}.${file.name.split('.').pop()}`;
      const { error } = await supabase.storage.from('invoice-assets').upload(fileName, file, { upsert: true });
      if (error) { notify('Upload failed: ' + error.message); setIsUploadingLogo(false); return; }
      const { data: urlData } = supabase.storage.from('invoice-assets').getPublicUrl(fileName);
      setInvoiceSettings({ ...invoiceSettings, logo_url: urlData.publicUrl });
      setIsUploadingLogo(false);
    };

  const handleLetterheadUpload = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      if (!['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'].includes(file.type)) {
        return notify('Only PNG, JPG, or PDF files allowed for letterhead.');
      }
      setIsUploadingLetterhead(true);
      const fileName = `letterhead-${profile?.id}-${Date.now()}.${file.name.split('.').pop()}`;
      const { error } = await supabase.storage.from('invoice-assets').upload(fileName, file, { upsert: true });
      if (error) { notify('Upload failed: ' + error.message); setIsUploadingLetterhead(false); return; }
      const { data: urlData } = supabase.storage.from('invoice-assets').getPublicUrl(fileName);
      setLetterheadUrl(urlData.publicUrl);
      setInvoiceSettings({ ...invoiceSettings, logo_url: urlData.publicUrl, template_mode: 'upload' });
      setIsUploadingLetterhead(false);
    };

  return {
    handleLetterheadUpload,
    handleLogoUpload,
    handleSaveInvoiceSettings,
    invoiceSettings,
    isSavingSettings,
    isSendingTestEmail,
    isUploadingLetterhead,
    isUploadingLogo,
    letterheadUrl,
    loadInvoiceSettings,
    setInvoiceSettings,
    setIsSendingTestEmail,
    setSmtpTestEmail,
    setSmtpTestResult,
    settingsSaved,
    smtpTestEmail,
    smtpTestResult,
  };
}
