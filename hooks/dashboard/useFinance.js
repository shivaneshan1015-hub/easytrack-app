import { useState } from 'react';
import { notify } from '../../lib/dialogs';
import * as XLSX from 'xlsx';

export default function useFinance({ addToast, setIsLoading, supabase }) {
  const [financials, setFinancials] = useState({
      totalSales: 0, totalCollected: 0, totalOutstanding: 0,
      cashCollected: 0, upiCollected: 0, chequeCollected: 0,
      agentRankings: {}, defaulterList: [], dailyTrend: [],
      shopPendingBills: [], topShops: [],
      aging07: 0, aging815: 0, aging1630: 0, aging30plus: 0
    });

  const [dateRange, setDateRange] = useState('month');

  const [customFrom, setCustomFrom] = useState('');

  const [customTo, setCustomTo] = useState('');

  const [chartType, setChartType] = useState('bar');

  const [returnsList, setReturnsList] = useState([]);

  const [allExpenses, setAllExpenses] = useState([]);

  const [expenseAgentFilter, setExpenseAgentFilter] = useState('all');

  const [expenseStatusFilter, setExpenseStatusFilter] = useState('all');

  const [agentTargets, setAgentTargets] = useState([]);

  const [targetModal, setTargetModal] = useState(null);

  async function calculateFinancialMetrics(range) {
      setIsLoading(true);
      const activeRange = range || dateRange;

      // Build date filter
      let fromDate = null;
      const now = new Date();
      if (activeRange === 'today') {
        fromDate = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
      } else if (activeRange === 'week') {
        const d = new Date(now); d.setDate(d.getDate() - 7);
        fromDate = d.toISOString();
      } else if (activeRange === 'month') {
        const d = new Date(now); d.setDate(d.getDate() - 30);
        fromDate = d.toISOString();
      } else if (activeRange === 'custom' && customFrom) {
        fromDate = new Date(customFrom).toISOString();
      }

      let query = supabase.from('transactions')
        .select('id, bill_number, bill_amount, amount_received, pending_amount, payment_mode, employee_name, created_at, shops(id, name)')
        .in('status', ['approved', 'delivered']);
      if (fromDate) query = query.gte('created_at', fromDate);
      if (activeRange === 'custom' && customTo) query = query.lte('created_at', new Date(customTo + 'T23:59:59').toISOString());

      const { data } = await query;
      if (data) {
        let salesSum = 0, collectedSum = 0, creditSum = 0, cashSum = 0, upiSum = 0, chequeSum = 0;
        let agents = {}, shopsDebt = {}, shopSales = {}, dailyMap = {}, shopPendingBills = [];
        const today = new Date();

        data.forEach(tx => {
          const amtValue = parseFloat(tx.bill_amount || 0);
          const recValue = parseFloat(tx.amount_received || 0);
          const pendValue = parseFloat(tx.pending_amount || 0);
          salesSum += amtValue; collectedSum += recValue; creditSum += pendValue;

          const mode = (tx.payment_mode || 'Cash').toLowerCase();
          if (mode.includes('cash')) cashSum += recValue;
          else if (mode.includes('upi') || mode.includes('gpay') || mode.includes('phonepe')) upiSum += recValue;
          else if (mode.includes('cheque')) chequeSum += recValue;

          // Agent stats
          if (tx.employee_name) {
            if (!agents[tx.employee_name]) agents[tx.employee_name] = { sales: 0, collected: 0, count: 0 };
            agents[tx.employee_name].sales += amtValue;
            agents[tx.employee_name].collected += recValue;
            agents[tx.employee_name].count += 1;
          }

          // Shop sales for top shops
          const shopName = tx.shops?.name || 'Unknown';
          if (!shopSales[shopName]) shopSales[shopName] = 0;
          shopSales[shopName] += amtValue;

          // Daily trend
          const dayKey = new Date(tx.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
          if (!dailyMap[dayKey]) dailyMap[dayKey] = { label: dayKey, sales: 0, date: new Date(tx.created_at) };
          dailyMap[dayKey].sales += amtValue;

          // Shop pending bills
          if (pendValue > 0) {
            shopPendingBills.push({
              billNumber: tx.bill_number,
              shopName: shopName,
              date: new Date(tx.created_at).toLocaleDateString('en-IN'),
              total: amtValue,
              pending: pendValue,
              createdAt: new Date(tx.created_at)
            });
          }
        });

        // Credit aging
        let aging07 = 0, aging815 = 0, aging1630 = 0, aging30plus = 0;
        shopPendingBills.forEach(bill => {
          const days = Math.floor((today - bill.createdAt) / (1000 * 60 * 60 * 24));
          if (days <= 7) aging07 += bill.pending;
          else if (days <= 15) aging815 += bill.pending;
          else if (days <= 30) aging1630 += bill.pending;
          else aging30plus += bill.pending;
        });

        // Top shops
        const topShops = Object.entries(shopSales)
          .map(([name, sales]) => ({ name, sales }))
          .sort((a, b) => b.sales - a.sales).slice(0, 8);

        // Daily trend sorted
        const dailyTrend = Object.values(dailyMap)
          .sort((a, b) => a.date - b.date);

        const sortedDefaulters = Object.entries(shopsDebt)
          .map(([name, balance]) => ({ name, balance }))
          .sort((a, b) => b.balance - a.balance).slice(0, 5);

        setFinancials({
          totalSales: salesSum, totalCollected: collectedSum, totalOutstanding: creditSum,
          cashCollected: cashSum, upiCollected: upiSum, chequeCollected: chequeSum,
          agentRankings: agents, defaulterList: sortedDefaulters,
          dailyTrend, shopPendingBills, topShops,
          aging07, aging815, aging1630, aging30plus
        });
      }
      setIsLoading(false);
    }

  async function loadAgentTargets() {
      const month = new Date().toISOString().slice(0, 7);
      const { data } = await supabase.from('agent_targets').select('*').eq('month', month);
      if (data) setAgentTargets(data);
    }

  const handleSaveTarget = async () => {
      if (!targetModal) return;
      const { error } = await supabase.from('agent_targets').upsert([{
        agent_name: targetModal.agentName,
        month: targetModal.month,
        sales_target: parseFloat(targetModal.salesTarget) || 0,
        collection_target: parseFloat(targetModal.collectionTarget) || 0,
      }], { onConflict: 'agent_name,month' });
      if (error) return notify('Failed to save target: ' + error.message);
      addToast(`✅ Target saved for ${targetModal.agentName}`);
      setTargetModal(null);
      loadAgentTargets();
    };

  async function loadReturns() {
      const { data } = await supabase
        .from('returns')
        .select('id, return_type, reason, total_credit, created_at, agent_name, transaction_id, transactions(bill_number, shops(name)), return_items(product_name, quantity, unit_price)')
        .order('created_at', { ascending: false })
        .limit(50);
      if (data) setReturnsList(data);
    }

  async function loadExpenses() {
      const { data } = await supabase.from('agent_expenses')
        .select('*')
        .order('expense_date', { ascending: false });
      if (data) setAllExpenses(data);
    }

  async function handleExpenseAction(id, newStatus) {
      const { error } = await supabase.from('agent_expenses').update({ status: newStatus }).eq('id', id);
      if (error) return notify('Failed: ' + error.message);
      setAllExpenses(prev => prev.map(e => e.id === id ? { ...e, status: newStatus } : e));
      addToast(`✅ Expense ${newStatus}`);
    }

  function exportFinanceExcel() {
      const wb = XLSX.utils.book_new();

      // Sheet 1: Summary
      const summaryRows = [
        ['Metric', 'Value (INR)'],
        ['Total Sales', financials.totalSales],
        ['Total Collected', financials.totalCollected],
        ['Total Outstanding', financials.totalOutstanding],
        ['Cash Collected', financials.cashCollected],
        ['UPI Collected', financials.upiCollected],
        ['Cheque Collected', financials.chequeCollected],
        ['Collection Efficiency %', financials.totalSales > 0 ? Math.round((financials.totalCollected / financials.totalSales) * 100) : 0],
        ['Aging 0-7 days', financials.aging07],
        ['Aging 8-15 days', financials.aging815],
        ['Aging 16-30 days', financials.aging1630],
        ['Aging 30+ days', financials.aging30plus],
      ];
      const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
      wsSummary['!cols'] = [{ wch: 28 }, { wch: 18 }];
      XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

      // Sheet 2: Agent Rankings
      const hasTargets = dateRange === 'month' && agentTargets.length > 0;
      const agentHeader = hasTargets
        ? ['Agent', 'Bills', 'Sales (INR)', 'Sales Target (INR)', 'Sales vs Target %', 'Collected (INR)', 'Collection Target (INR)', 'Collection vs Target %', 'Efficiency %']
        : ['Agent', 'Bills', 'Sales (INR)', 'Collected (INR)', 'Efficiency %'];
      const agentRows = [agentHeader];
      Object.entries(financials.agentRankings || {})
        .sort((a, b) => b[1].sales - a[1].sales)
        .forEach(([name, d]) => {
          const tgt = hasTargets ? agentTargets.find(t => t.agent_name === name) : null;
          const eff = d.sales > 0 ? Math.round((d.collected / d.sales) * 100) : 0;
          if (hasTargets) {
            const sPct = tgt?.sales_target > 0 ? Math.round(d.sales / tgt.sales_target * 100) : '';
            const cPct = tgt?.collection_target > 0 ? Math.round(d.collected / tgt.collection_target * 100) : '';
            agentRows.push([name, d.count, d.sales, tgt?.sales_target || '', sPct !== '' ? sPct + '%' : '—', d.collected, tgt?.collection_target || '', cPct !== '' ? cPct + '%' : '—', eff]);
          } else {
            agentRows.push([name, d.count, d.sales, d.collected, eff]);
          }
        });
      const wsAgents = XLSX.utils.aoa_to_sheet(agentRows);
      wsAgents['!cols'] = hasTargets
        ? [{ wch: 20 }, { wch: 8 }, { wch: 16 }, { wch: 18 }, { wch: 16 }, { wch: 16 }, { wch: 22 }, { wch: 22 }, { wch: 12 }]
        : [{ wch: 20 }, { wch: 8 }, { wch: 16 }, { wch: 16 }, { wch: 14 }];
      XLSX.utils.book_append_sheet(wb, wsAgents, 'Agent Rankings');

      // Sheet 3: Pending Bills
      const pendingRows = [['Bill No', 'Shop', 'Date', 'Bill Amount (INR)', 'Pending (INR)']];
      (financials.shopPendingBills || []).forEach(b => {
        pendingRows.push([b.billNumber, b.shopName, b.date, b.total, b.pending]);
      });
      const wsPending = XLSX.utils.aoa_to_sheet(pendingRows);
      wsPending['!cols'] = [{ wch: 16 }, { wch: 22 }, { wch: 14 }, { wch: 18 }, { wch: 14 }];
      XLSX.utils.book_append_sheet(wb, wsPending, 'Pending Bills');

      const label = dateRange === 'today' ? 'Today' : dateRange === 'week' ? 'ThisWeek' : dateRange === 'month' ? 'ThisMonth' : 'Custom';
      XLSX.writeFile(wb, `EasyTrack_Finance_${label}_${new Date().toISOString().split('T')[0]}.xlsx`);
    }

  function exportFinancePdf() {
      const pdfHasTargets = dateRange === 'month' && agentTargets.length > 0;
      const pctColor = (pct) => pct >= 100 ? '#16a34a' : pct >= 75 ? '#d97706' : '#dc2626';
      const agentRows = Object.entries(financials.agentRankings || {})
        .sort((a, b) => b[1].sales - a[1].sales)
        .map(([name, d], i) => {
          const tgt = pdfHasTargets ? agentTargets.find(t => t.agent_name === name) : null;
          const sPct = tgt?.sales_target > 0 ? Math.min(100, Math.round(d.sales / tgt.sales_target * 100)) : null;
          const cPct = tgt?.collection_target > 0 ? Math.min(100, Math.round(d.collected / tgt.collection_target * 100)) : null;
          const eff = d.sales > 0 ? Math.round((d.collected / d.sales) * 100) : 0;
          const tgtCols = pdfHasTargets
            ? `<td style="text-align:center;font-weight:bold;color:${sPct !== null ? pctColor(sPct) : '#94a3b8'}">${sPct !== null ? sPct + '%' : '—'}</td>
               <td style="text-align:center;font-weight:bold;color:${cPct !== null ? pctColor(cPct) : '#94a3b8'}">${cPct !== null ? cPct + '%' : '—'}</td>`
            : '';
          return `<tr style="background:${i % 2 === 0 ? '#fff' : '#f8fafc'}">
            <td>${name}</td><td style="text-align:center">${d.count}</td>
            <td style="text-align:right">₹${d.sales.toLocaleString('en-IN')}</td>
            <td style="text-align:right;color:#16a34a">₹${d.collected.toLocaleString('en-IN')}</td>
            <td style="text-align:center">${eff}%</td>
            ${tgtCols}
          </tr>`;
        }).join('');
      const agentThead = pdfHasTargets
        ? '<tr><th>Agent</th><th>Bills</th><th>Sales</th><th>Collected</th><th>Efficiency</th><th>Sales vs Target</th><th>Collection vs Target</th></tr>'
        : '<tr><th>Agent</th><th>Bills</th><th>Sales</th><th>Collected</th><th>Efficiency</th></tr>';
      const agentColspan = pdfHasTargets ? 7 : 5;
      const pendingRows = (financials.shopPendingBills || [])
        .map((b, i) => `<tr style="background:${i % 2 === 0 ? '#fff' : '#f8fafc'}">
          <td>${b.billNumber}</td><td>${b.shopName}</td><td>${b.date}</td>
          <td style="text-align:right">₹${parseFloat(b.total).toLocaleString('en-IN')}</td>
          <td style="text-align:right;color:#dc2626">₹${parseFloat(b.pending).toLocaleString('en-IN')}</td>
        </tr>`).join('');
      const label = dateRange === 'today' ? 'Today' : dateRange === 'week' ? 'This Week' : dateRange === 'month' ? 'This Month' : 'Custom Range';
      const eff = financials.totalSales > 0 ? Math.round((financials.totalCollected / financials.totalSales) * 100) : 0;
      const win = window.open('', '_blank');
      win.document.write(`<!DOCTYPE html><html><head><title>EasyTrack Finance Report</title>
      <style>body{font-family:Arial,sans-serif;padding:20px;color:#0f172a}h1{font-size:18px;margin-bottom:4px}h2{font-size:14px;margin:24px 0 10px;border-bottom:2px solid #0f172a;padding-bottom:6px}
      p.sub{font-size:12px;color:#64748b;margin:0 0 16px}.cards{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:8px}.card{border:1px solid #e2e8f0;border-radius:6px;padding:12px 16px;min-width:140px}
      .card .label{font-size:10px;color:#64748b;font-weight:bold;text-transform:uppercase}.card .val{font-size:20px;font-weight:bold;margin-top:4px}
      table{width:100%;border-collapse:collapse;font-size:12px}th{background:#0f172a;color:#fff;padding:8px 10px;text-align:left}td{padding:7px 10px;border-bottom:1px solid #e2e8f0}
      @media print{body{padding:10px}}</style></head><body>
      <h1>EasyTrack — Financial Report</h1>
      <p class="sub">Period: ${label} &nbsp;|&nbsp; Generated: ${new Date().toLocaleString('en-IN')}${pdfHasTargets ? ' &nbsp;|&nbsp; 🎯 Targets included' : ''}</p>
      <div class="cards">
        <div class="card"><div class="label">Total Sales</div><div class="val">₹${financials.totalSales.toLocaleString('en-IN')}</div></div>
        <div class="card"><div class="label" style="color:#16a34a">Collected</div><div class="val" style="color:#16a34a">₹${financials.totalCollected.toLocaleString('en-IN')}</div></div>
        <div class="card"><div class="label" style="color:#dc2626">Outstanding</div><div class="val" style="color:#dc2626">₹${financials.totalOutstanding.toLocaleString('en-IN')}</div></div>
        <div class="card" style="background:#0f172a"><div class="label" style="color:#94a3b8">Efficiency</div><div class="val" style="color:#4ade80">${eff}%</div></div>
      </div>
      <h2>Agent Rankings</h2>
      <table><thead>${agentThead}</thead><tbody>${agentRows || '<tr><td colspan="' + agentColspan + '" style="color:#64748b;text-align:center">No data</td></tr>'}</tbody></table>
      <h2>Pending Bills (${(financials.shopPendingBills || []).length})</h2>
      <table><thead><tr><th>Bill No</th><th>Shop</th><th>Date</th><th>Total</th><th>Pending</th></tr></thead><tbody>${pendingRows || '<tr><td colspan="5" style="color:#64748b;text-align:center">No pending bills</td></tr>'}</tbody></table>
      <script>window.onload=()=>window.print()</script></body></html>`);
      win.document.close();
    }

  return {
    agentTargets,
    allExpenses,
    calculateFinancialMetrics,
    chartType,
    customFrom,
    customTo,
    dateRange,
    expenseAgentFilter,
    expenseStatusFilter,
    exportFinanceExcel,
    exportFinancePdf,
    financials,
    handleExpenseAction,
    handleSaveTarget,
    loadAgentTargets,
    loadExpenses,
    loadReturns,
    returnsList,
    setChartType,
    setCustomFrom,
    setCustomTo,
    setDateRange,
    setExpenseAgentFilter,
    setExpenseStatusFilter,
    setTargetModal,
    targetModal,
  };
}
