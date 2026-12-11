import { useState } from 'react';
import { notify } from '../../lib/dialogs';
import { isNetworkError } from '../../lib/syncEngine';
import { enqueueAction } from '../../lib/offlineStore';

export default function useExpenses({ addToast, profile, selectedEmployee, supabase }) {
  const [myExpenses, setMyExpenses] = useState([]);

  const [expenseCategory, setExpenseCategory] = useState('Fuel');

  const [expenseAmount, setExpenseAmount] = useState('');

  const [expenseNote, setExpenseNote] = useState('');

  const [expenseDate, setExpenseDate] = useState('');

  const [isSubmittingExpense, setIsSubmittingExpense] = useState(false);

  const [expenseFilter, setExpenseFilter] = useState('all');

  const [receiptFile, setReceiptFile] = useState(null);

  const [receiptPreview, setReceiptPreview] = useState(null);

  async function loadMyExpenses() {
      const agentName = profile?.full_name;
      if (!agentName) return;
      const { data } = await supabase.from('agent_expenses')
        .select('*')
        .eq('agent_name', agentName)
        .order('expense_date', { ascending: false });
      if (data) setMyExpenses(data);
    }

  const handleReceiptSelect = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      setReceiptFile(file);
      setReceiptPreview(URL.createObjectURL(file));
    };

  async function handleSubmitExpense(e) {
      e.preventDefault();
      const amt = parseFloat(expenseAmount);
      if (isNaN(amt) || amt <= 0) return notify('Enter a valid amount.');
      if (!expenseDate) return notify('Select an expense date.');
      setIsSubmittingExpense(true);
      try {
        const clientRef = crypto.randomUUID();
        const expenseRow = {
          agent_name: profile?.full_name || selectedEmployee,
          category: expenseCategory,
          amount: amt,
          note: expenseNote.trim() || null,
          expense_date: expenseDate,
          status: 'pending',
        };
        let error = null;
        try {
          if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new TypeError('offline');
          let receiptUrl = null;
          if (receiptFile) {
            const fileName = `receipt-${profile?.id}-${clientRef}.${receiptFile.name.split('.').pop()}`;
            const { error: upErr } = await supabase.storage.from('expense-receipts').upload(fileName, receiptFile, { upsert: true });
            if (upErr) throw upErr;
            const { data: urlData } = supabase.storage.from('expense-receipts').getPublicUrl(fileName);
            receiptUrl = urlData.publicUrl;
          }
          ({ error } = await supabase.from('agent_expenses').insert([{ ...expenseRow, receipt_url: receiptUrl, client_ref: clientRef }]));
          if (error && /client_ref/.test(error.message || '')) {
            ({ error } = await supabase.from('agent_expenses').insert([{ ...expenseRow, receipt_url: receiptUrl }]));
          }
          if (error && isNetworkError(error)) throw error;
        } catch (netErr) {
          if (!isNetworkError(netErr)) throw netErr;
          await enqueueAction({
            clientRef, type: 'expense', label: `Expense · ₹${amt}`, userId: profile?.id,
            payload: expenseRow, receiptBlob: receiptFile || null, receiptName: receiptFile?.name || null,
          });
          addToast('⏳ Saved offline — expense will sync when back online');
          setExpenseAmount(''); setExpenseNote(''); setExpenseDate(''); setExpenseCategory('Fuel');
          setReceiptFile(null); setReceiptPreview(null);
          return;
        }
        if (error) throw error;
        addToast(`✅ Expense submitted — ₹${amt.toLocaleString('en-IN')} (${expenseCategory})`);
        setExpenseAmount('');
        setExpenseNote('');
        setExpenseDate('');
        setExpenseCategory('Fuel');
        setReceiptFile(null);
        setReceiptPreview(null);
        loadMyExpenses();
      } catch (err) {
        notify('Failed to submit: ' + err.message);
      } finally {
        setIsSubmittingExpense(false);
      }
    }

  const nowDate = new Date();

  const thisMonthExpenses = myExpenses.filter(e => {
      const d = new Date(e.expense_date);
      return d.getMonth() === nowDate.getMonth() && d.getFullYear() === nowDate.getFullYear();
    });

  const claimedThisMonth = thisMonthExpenses.reduce((s, e) => s + parseFloat(e.amount || 0), 0);

  const approvedThisMonth = thisMonthExpenses.filter(e => e.status === 'approved').reduce((s, e) => s + parseFloat(e.amount || 0), 0);

  const filteredExpenses = myExpenses.filter(e => expenseFilter === 'all' || e.status === expenseFilter);

  return {
    approvedThisMonth,
    claimedThisMonth,
    expenseAmount,
    expenseCategory,
    expenseDate,
    expenseFilter,
    expenseNote,
    filteredExpenses,
    handleReceiptSelect,
    handleSubmitExpense,
    isSubmittingExpense,
    loadMyExpenses,
    receiptPreview,
    setExpenseAmount,
    setExpenseCategory,
    setExpenseDate,
    setExpenseFilter,
    setExpenseNote,
  };
}
