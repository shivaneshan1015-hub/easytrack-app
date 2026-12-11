import ChartView from '../ChartView';

export default function FinanceTab({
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
  exportPendingBillsExcel,
  financials,
  handleExpenseAction,
  returnsList,
  selectedShopFilter,
  setChartType,
  setCustomFrom,
  setCustomTo,
  setDateRange,
  setExpenseAgentFilter,
  setExpenseStatusFilter,
  setSelectedShopFilter,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                    {/* ── DATE FILTER ── */}
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                      {['today', 'week', 'month', 'custom'].map(range => (
                        <button key={range} onClick={() => {
                          setDateRange(range);
                          if (range !== 'custom') calculateFinancialMetrics(range);
                        }}
                          style={{ padding: '8px 18px', borderRadius: '6px', border: '1px solid #e2e8f0', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', backgroundColor: dateRange === range ? '#0f172a' : '#ffffff', color: dateRange === range ? '#ffffff' : '#475569' }}>
                          {range === 'today' ? 'Today' : range === 'week' ? 'This Week' : range === 'month' ? 'This Month' : 'Custom'}
                        </button>
                      ))}
                      {dateRange === 'custom' && (
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <input type="date" value={customFrom} onChange={e => setCustomFrom(e.target.value)}
                            style={{ padding: '7px 10px', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '13px' }} />
                          <span style={{ color: '#64748b' }}>to</span>
                          <input type="date" value={customTo} onChange={e => setCustomTo(e.target.value)}
                            style={{ padding: '7px 10px', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '13px' }} />
                          <button onClick={() => calculateFinancialMetrics('custom')}
                            style={{ padding: '7px 16px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>Apply</button>
                        </div>
                      )}
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={exportFinanceExcel}
                          style={{ padding: '8px 16px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                          ⬇ Excel
                        </button>
                        <button onClick={exportFinancePdf}
                          style={{ padding: '8px 16px', backgroundColor: '#0f172a', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                          🖨 PDF
                        </button>
                      </div>
                    </div>

                    {/* ── SUMMARY CARDS ── */}
                    <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                      <div style={{ backgroundColor: '#ffffff', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0', flex: 1, minWidth: '160px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}>Total Sales</span>
                        <strong style={{ fontSize: '22px', display: 'block', marginTop: '6px' }}>₹{financials.totalSales.toLocaleString('en-IN')}</strong>
                      </div>
                      <div style={{ backgroundColor: '#ffffff', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0', flex: 1, minWidth: '160px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#16a34a', textTransform: 'uppercase' }}>Collected</span>
                        <strong style={{ fontSize: '22px', display: 'block', color: '#16a34a', marginTop: '6px' }}>₹{financials.totalCollected.toLocaleString('en-IN')}</strong>
                      </div>
                      <div style={{ backgroundColor: '#ffffff', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0', flex: 1, minWidth: '160px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#dc2626', textTransform: 'uppercase' }}>Outstanding</span>
                        <strong style={{ fontSize: '22px', display: 'block', color: '#dc2626', marginTop: '6px' }}>₹{financials.totalOutstanding.toLocaleString('en-IN')}</strong>
                      </div>
                      <div style={{ backgroundColor: '#0f172a', padding: '20px', borderRadius: '8px', flex: 1, minWidth: '160px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#94a3b8', textTransform: 'uppercase' }}>Collection Efficiency</span>
                        <strong style={{ fontSize: '28px', display: 'block', color: financials.totalSales > 0 ? '#4ade80' : '#64748b', marginTop: '6px' }}>
                          {financials.totalSales > 0 ? Math.round((financials.totalCollected / financials.totalSales) * 100) : 0}%
                        </strong>
                      </div>
                    </div>

                    {/* ── COLLECTION BREAKDOWN ── */}
                    <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <h3 style={{ margin: '0 0 16px', fontSize: '15px', fontWeight: 'bold' }}>Collection Breakdown</h3>
                      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                        {[
                          { label: '💵 Cash', value: financials.cashCollected, color: '#16a34a' },
                          { label: '📱 UPI', value: financials.upiCollected, color: '#2563eb' },
                          { label: '🏢 Cheque', value: financials.chequeCollected, color: '#7c3aed' }
                        ].map(item => (
                          <div key={item.label} style={{ flex: 1, minWidth: '120px', padding: '14px', backgroundColor: '#f8fafc', borderRadius: '8px', borderLeft: `4px solid ${item.color}` }}>
                            <span style={{ fontSize: '13px', color: '#64748b' }}>{item.label}</span>
                            <strong style={{ display: 'block', fontSize: '18px', color: item.color, marginTop: '4px' }}>₹{item.value.toLocaleString('en-IN')}</strong>
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                              {financials.totalCollected > 0 ? Math.round((item.value / financials.totalCollected) * 100) : 0}% of total
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* ── DAILY SALES TREND ── */}
                    <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '8px' }}>
                        <h3 style={{ margin: '0', fontSize: '15px', fontWeight: 'bold' }}>Daily Sales Trend</h3>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button onClick={() => setChartType('bar')}
                            style={{ padding: '6px 14px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', backgroundColor: chartType === 'bar' ? '#0f172a' : '#ffffff', color: chartType === 'bar' ? '#ffffff' : '#475569' }}>
                            📊 Bar (7 days)
                          </button>
                          <button onClick={() => setChartType('line')}
                            style={{ padding: '6px 14px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', backgroundColor: chartType === 'line' ? '#0f172a' : '#ffffff', color: chartType === 'line' ? '#ffffff' : '#475569' }}>
                            📈 Line (30 days)
                          </button>
                        </div>
                      </div>
                      {financials.dailyTrend && financials.dailyTrend.length > 0 ? (
                        <ChartView chartType={chartType} data={financials.dailyTrend} />
                      ) : (
                        <p style={{ color: '#64748b', fontSize: '13px', textAlign: 'center', padding: '20px' }}>No sales data for this period.</p>
                      )}
                    </div>

                    {/* ── SHOP PENDING BILLS ── */}
                    <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                        <h3 style={{ margin: '0', fontSize: '15px', fontWeight: 'bold' }}>Shop Pending Bills</h3>
                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                          <select value={selectedShopFilter} onChange={e => setSelectedShopFilter(e.target.value)}
                            style={{ padding: '8px 14px', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '13px', backgroundColor: '#ffffff', minWidth: '200px' }}>
                            <option value="all">All Shops</option>
                            {financials.shopPendingBills && [...new Set(financials.shopPendingBills.map(b => b.shopName))].map(name => (
                              <option key={name} value={name}>{name}</option>
                            ))}
                          </select>
                          <button onClick={exportPendingBillsExcel}
                            style={{ padding: '8px 14px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}>
                            ⬇ Download Excel
                          </button>
                        </div>
                      </div>
                      {financials.shopPendingBills && financials.shopPendingBills.length > 0 ? (
                        <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', minWidth: '500px', borderCollapse: 'collapse', fontSize: '13px' }}>
                          <thead><tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                            <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Bill Number</th>
                            <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Shop</th>
                            <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Date</th>
                            <th style={{ padding: '10px 12px', textAlign: 'right', color: '#475569' }}>Total Bill</th>
                            <th style={{ padding: '10px 12px', textAlign: 'right', color: '#475569' }}>Pending</th>
                          </tr></thead>
                          <tbody>
                            {financials.shopPendingBills
                              .filter(b => selectedShopFilter === 'all' || b.shopName === selectedShopFilter)
                              .map((bill, i) => (
                                <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                  <td style={{ padding: '10px 12px', fontWeight: 'bold' }}>{bill.billNumber}</td>
                                  <td style={{ padding: '10px 12px' }}>{bill.shopName}</td>
                                  <td style={{ padding: '10px 12px', color: '#64748b' }}>{bill.date}</td>
                                  <td style={{ padding: '10px 12px', textAlign: 'right' }}>₹{parseFloat(bill.total).toLocaleString('en-IN')}</td>
                                  <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 'bold', color: '#dc2626' }}>₹{parseFloat(bill.pending).toLocaleString('en-IN')}</td>
                                </tr>
                              ))}
                          </tbody>
                          <tfoot>
                            <tr style={{ backgroundColor: '#f8fafc', borderTop: '2px solid #e2e8f0' }}>
                              <td colSpan={3} style={{ padding: '10px 12px', fontWeight: 'bold', fontSize: '13px' }}>
                                {selectedShopFilter === 'all' ? 'All Shops Total' : selectedShopFilter}
                              </td>
                              <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 'bold' }}>
                                ₹{financials.shopPendingBills.filter(b => selectedShopFilter === 'all' || b.shopName === selectedShopFilter).reduce((s, b) => s + parseFloat(b.total), 0).toLocaleString('en-IN')}
                              </td>
                              <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 'bold', color: '#dc2626' }}>
                                ₹{financials.shopPendingBills.filter(b => selectedShopFilter === 'all' || b.shopName === selectedShopFilter).reduce((s, b) => s + parseFloat(b.pending), 0).toLocaleString('en-IN')}
                              </td>
                            </tr>
                          </tfoot>
                        </table>
                        </div>
                      ) : (
                        <p style={{ color: '#16a34a', fontSize: '13px', textAlign: 'center', padding: '20px' }}>✅ No pending bills!</p>
                      )}
                    </div>

                    {/* ── CREDIT AGING ── */}
                    <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <h3 style={{ margin: '0 0 16px', fontSize: '15px', fontWeight: 'bold' }}>Credit Aging</h3>
                      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        {[
                          { label: '0-7 days', key: 'aging07', color: '#16a34a' },
                          { label: '8-15 days', key: 'aging815', color: '#f59e0b' },
                          { label: '16-30 days', key: 'aging1630', color: '#f97316' },
                          { label: '30+ days', key: 'aging30plus', color: '#dc2626' }
                        ].map(item => (
                          <div key={item.key} style={{ flex: 1, minWidth: '120px', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px', borderTop: `4px solid ${item.color}`, textAlign: 'center' }}>
                            <p style={{ margin: '0 0 6px', fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>{item.label}</p>
                            <strong style={{ fontSize: '18px', color: item.color }}>₹{(financials[item.key] || 0).toLocaleString('en-IN')}</strong>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* ── TOP PERFORMING SHOPS ── */}
                    <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <h3 style={{ margin: '0 0 16px', fontSize: '15px', fontWeight: 'bold' }}>🏆 Top Performing Shops</h3>
                      {financials.topShops && financials.topShops.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {financials.topShops.map((shop, i) => {
                            const maxSales = financials.topShops[0].sales;
                            const pct = maxSales > 0 ? (shop.sales / maxSales) * 100 : 0;
                            return (
                              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <span style={{ width: '22px', height: '22px', borderRadius: '50%', backgroundColor: i === 0 ? '#f59e0b' : i === 1 ? '#94a3b8' : '#b45309', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 'bold', flexShrink: 0 }}>{i + 1}</span>
                                <span style={{ width: '140px', fontSize: '13px', fontWeight: '500', flexShrink: 0 }}>{shop.name}</span>
                                <div style={{ flex: 1, backgroundColor: '#f1f5f9', borderRadius: '4px', height: '8px' }}>
                                  <div style={{ width: `${pct}%`, backgroundColor: '#2563eb', borderRadius: '4px', height: '8px' }}></div>
                                </div>
                                <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#0f172a', width: '90px', textAlign: 'right' }}>₹{shop.sales.toLocaleString('en-IN')}</span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p style={{ color: '#64748b', fontSize: '13px' }}>No data available.</p>
                      )}
                    </div>

                    {/* ── AGENT DETAILED REPORT ── */}
                    <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                        <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 'bold' }}>👥 Agent Detailed Report</h3>
                        {dateRange !== 'month' && agentTargets.length > 0 && (
                          <span style={{ fontSize: '12px', color: '#64748b', backgroundColor: '#f8fafc', padding: '4px 10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                            🎯 Switch to "This Month" to see targets
                          </span>
                        )}
                      </div>
                      <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', minWidth: dateRange === 'month' ? '780px' : '560px', borderCollapse: 'collapse', fontSize: '13px' }}>
                        <thead><tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                          <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Agent</th>
                          <th style={{ padding: '10px 12px', textAlign: 'right', color: '#475569' }}>Bills</th>
                          <th style={{ padding: '10px 12px', textAlign: 'right', color: '#475569' }}>Total Sales</th>
                          <th style={{ padding: '10px 12px', textAlign: 'right', color: '#475569' }}>Collected</th>
                          <th style={{ padding: '10px 12px', textAlign: 'right', color: '#475569' }}>Avg Bill</th>
                          <th style={{ padding: '10px 12px', textAlign: 'right', color: '#475569' }}>Collection %</th>
                          {dateRange === 'month' && <th style={{ padding: '10px 12px', textAlign: 'right', color: '#475569' }}>Sales vs Target</th>}
                          {dateRange === 'month' && <th style={{ padding: '10px 12px', textAlign: 'right', color: '#475569' }}>Collection vs Target</th>}
                        </tr></thead>
                        <tbody>{Object.entries(financials.agentRankings || {}).map(([name, data], i) => {
                          const tgt = dateRange === 'month' ? agentTargets.find(t => t.agent_name === name) : null;
                          const sPct = tgt?.sales_target > 0 ? Math.min(100, Math.round(data.sales / tgt.sales_target * 100)) : null;
                          const cPct = tgt?.collection_target > 0 ? Math.min(100, Math.round(data.collected / tgt.collection_target * 100)) : null;
                          const tgtCell = (pct, target) => pct !== null ? (
                            <div style={{ textAlign: 'right' }}>
                              <span style={{ fontSize: '12px', fontWeight: 'bold', color: pct >= 100 ? '#16a34a' : pct >= 75 ? '#d97706' : '#dc2626' }}>{pct}%</span>
                              <div style={{ height: '4px', backgroundColor: '#e2e8f0', borderRadius: '2px', margin: '4px 0 2px' }}>
                                <div style={{ height: '100%', width: `${pct}%`, backgroundColor: pct >= 100 ? '#16a34a' : pct >= 75 ? '#f59e0b' : '#2563eb', borderRadius: '2px' }} />
                              </div>
                              <span style={{ fontSize: '10px', color: '#94a3b8' }}>/ ₹{Number(target).toLocaleString('en-IN')}</span>
                            </div>
                          ) : <span style={{ color: '#cbd5e1', fontSize: '12px' }}>—</span>;
                          return (
                            <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                              <td style={{ padding: '10px 12px', fontWeight: 'bold' }}>{name}</td>
                              <td style={{ padding: '10px 12px', textAlign: 'right' }}>{data.count || 0}</td>
                              <td style={{ padding: '10px 12px', textAlign: 'right', color: '#2563eb' }}>₹{data.sales.toLocaleString('en-IN')}</td>
                              <td style={{ padding: '10px 12px', textAlign: 'right', color: '#16a34a' }}>₹{data.collected.toLocaleString('en-IN')}</td>
                              <td style={{ padding: '10px 12px', textAlign: 'right' }}>₹{data.count > 0 ? Math.round(data.sales / data.count).toLocaleString('en-IN') : 0}</td>
                              <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                                <span style={{ backgroundColor: data.sales > 0 && (data.collected / data.sales) >= 0.8 ? '#dcfce7' : '#fef9c3', color: data.sales > 0 && (data.collected / data.sales) >= 0.8 ? '#16a34a' : '#854d0e', padding: '3px 8px', borderRadius: '20px', fontWeight: 'bold' }}>
                                  {data.sales > 0 ? Math.round((data.collected / data.sales) * 100) : 0}%
                                </span>
                              </td>
                              {dateRange === 'month' && <td style={{ padding: '10px 12px' }}>{tgtCell(sPct, tgt?.sales_target)}</td>}
                              {dateRange === 'month' && <td style={{ padding: '10px 12px' }}>{tgtCell(cPct, tgt?.collection_target)}</td>}
                            </tr>
                          );
                        })}</tbody>
                      </table>
                      </div>
                    </div>

                    {/* ── AGENT EXPENSES ── */}
                    {(() => {
                      const agentNames = [...new Set(allExpenses.map(e => e.agent_name))].sort();
                      const filtered = allExpenses.filter(e =>
                        (expenseAgentFilter === 'all' || e.agent_name === expenseAgentFilter) &&
                        (expenseStatusFilter === 'all' || e.status === expenseStatusFilter)
                      );
                      const pendingTotal = allExpenses.filter(e => e.status === 'pending').reduce((s, e) => s + parseFloat(e.amount || 0), 0);
                      const approvedTotal = allExpenses.filter(e => e.status === 'approved').reduce((s, e) => s + parseFloat(e.amount || 0), 0);
                      return (
                        <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 'bold' }}>💰 Agent Expenses</h3>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                              <select value={expenseAgentFilter} onChange={e => setExpenseAgentFilter(e.target.value)}
                                style={{ padding: '6px 10px', border: '1.5px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}>
                                <option value="all">All Agents</option>
                                {agentNames.map(n => <option key={n} value={n}>{n}</option>)}
                              </select>
                              <select value={expenseStatusFilter} onChange={e => setExpenseStatusFilter(e.target.value)}
                                style={{ padding: '6px 10px', border: '1.5px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}>
                                <option value="all">All Status</option>
                                <option value="pending">Pending</option>
                                <option value="approved">Approved</option>
                                <option value="rejected">Rejected</option>
                              </select>
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
                            {[
                              { label: '⏳ Pending', value: pendingTotal, color: '#d97706', bg: '#fef9c3' },
                              { label: '✓ Approved', value: approvedTotal, color: '#16a34a', bg: '#dcfce7' },
                              { label: '📦 Total Records', value: allExpenses.length, color: '#64748b', bg: '#f1f5f9', isCount: true },
                            ].map(item => (
                              <div key={item.label} style={{ flex: 1, minWidth: '120px', padding: '14px', backgroundColor: item.bg, borderRadius: '8px' }}>
                                <span style={{ fontSize: '12px', color: '#64748b' }}>{item.label}</span>
                                <strong style={{ display: 'block', fontSize: '18px', color: item.color, marginTop: '4px' }}>
                                  {item.isCount ? item.value : `₹${item.value.toLocaleString('en-IN')}`}
                                </strong>
                              </div>
                            ))}
                          </div>
                          {filtered.length === 0 ? (
                            <p style={{ color: '#64748b', fontSize: '13px', textAlign: 'center', padding: '20px' }}>No expenses found.</p>
                          ) : (
                            <div style={{ overflowX: 'auto' }}>
                              <table style={{ width: '100%', minWidth: '700px', borderCollapse: 'collapse', fontSize: '13px' }}>
                                <thead><tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                                  <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Date</th>
                                  <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Agent</th>
                                  <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Category</th>
                                  <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Note</th>
                                  <th style={{ padding: '10px 12px', textAlign: 'right', color: '#475569' }}>Amount</th>
                                  <th style={{ padding: '10px 12px', textAlign: 'center', color: '#475569' }}>Status</th>
                                  <th style={{ padding: '10px 12px', textAlign: 'center', color: '#475569' }}>Receipt</th>
                                  <th style={{ padding: '10px 12px', textAlign: 'center', color: '#475569' }}>Action</th>
                                </tr></thead>
                                <tbody>{filtered.map(exp => {
                                  const isPending = exp.status === 'pending';
                                  const isApproved = exp.status === 'approved';
                                  return (
                                    <tr key={exp.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                      <td style={{ padding: '10px 12px', color: '#64748b' }}>{new Date(exp.expense_date).toLocaleDateString('en-IN')}</td>
                                      <td style={{ padding: '10px 12px', fontWeight: '500' }}>{exp.agent_name}</td>
                                      <td style={{ padding: '10px 12px', color: '#475569' }}>{exp.category}</td>
                                      <td style={{ padding: '10px 12px', color: '#64748b', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{exp.note || '—'}</td>
                                      <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 'bold', color: '#0f172a' }}>₹{parseFloat(exp.amount).toLocaleString('en-IN')}</td>
                                      <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                                        <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', backgroundColor: isApproved ? '#dcfce7' : isPending ? '#fef9c3' : '#fee2e2', color: isApproved ? '#16a34a' : isPending ? '#ca8a04' : '#dc2626' }}>
                                          {isApproved ? '✓ Approved' : isPending ? '⏳ Pending' : '✕ Rejected'}
                                        </span>
                                      </td>
                                      <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                                        {exp.receipt_url ? (
                                          <a href={exp.receipt_url} target="_blank" rel="noopener noreferrer"
                                            style={{ color: '#2563eb', fontSize: '12px', fontWeight: 'bold', textDecoration: 'underline' }}>📷 View</a>
                                        ) : (
                                          <span style={{ color: '#cbd5e1', fontSize: '12px' }}>—</span>
                                        )}
                                      </td>
                                      <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                                        {isPending && (
                                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                            <button onClick={() => handleExpenseAction(exp.id, 'approved')}
                                              style={{ padding: '5px 12px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>✓ Approve</button>
                                            <button onClick={() => handleExpenseAction(exp.id, 'rejected')}
                                              style={{ padding: '5px 12px', backgroundColor: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>✕ Reject</button>
                                          </div>
                                        )}
                                        {!isPending && (
                                          <button onClick={() => handleExpenseAction(exp.id, 'pending')}
                                            style={{ padding: '5px 12px', backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '4px', fontSize: '11px', cursor: 'pointer' }}>Undo</button>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })}</tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* ── RETURNS & DAMAGES ── */}
                    <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <h3 style={{ margin: '0 0 16px', fontSize: '15px', fontWeight: 'bold' }}>↩ Returns & Damages</h3>
                      {returnsList.length === 0 ? (
                        <p style={{ color: '#64748b', fontSize: '13px', textAlign: 'center', padding: '20px' }}>No returns or damages recorded yet.</p>
                      ) : (
                        <>
                          <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
                            {[
                              { label: '↩ Total Returns', value: returnsList.filter(r => r.return_type === 'return').reduce((s, r) => s + parseFloat(r.total_credit || 0), 0), color: '#2563eb' },
                              { label: '⚠️ Total Damages', value: returnsList.filter(r => r.return_type === 'damage').reduce((s, r) => s + parseFloat(r.total_credit || 0), 0), color: '#dc2626' },
                              { label: '📦 Total Records', value: returnsList.length, color: '#64748b', isCount: true }
                            ].map(item => (
                              <div key={item.label} style={{ flex: 1, minWidth: '120px', padding: '14px', backgroundColor: '#f8fafc', borderRadius: '8px', borderLeft: `4px solid ${item.color}` }}>
                                <span style={{ fontSize: '13px', color: '#64748b' }}>{item.label}</span>
                                <strong style={{ display: 'block', fontSize: '18px', color: item.color, marginTop: '4px' }}>
                                  {item.isCount ? item.value : `₹${item.value.toLocaleString('en-IN')}`}
                                </strong>
                              </div>
                            ))}
                          </div>
                          <div style={{ overflowX: 'auto' }}>
                          <table style={{ width: '100%', minWidth: '800px', borderCollapse: 'collapse', fontSize: '13px' }}>
                            <thead><tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                              <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Date</th>
                              <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Bill</th>
                              <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Shop</th>
                              <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Agent</th>
                              <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Type</th>
                              <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Products</th>
                              <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Reason</th>
                              <th style={{ padding: '10px 12px', textAlign: 'right', color: '#475569' }}>Credit</th>
                            </tr></thead>
                            <tbody>{returnsList.map((r) => (
                              <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: '10px 12px', color: '#64748b' }}>{new Date(r.created_at).toLocaleDateString('en-IN')}</td>
                                <td style={{ padding: '10px 12px', fontWeight: 'bold' }}>{r.transactions?.bill_number || '—'}</td>
                                <td style={{ padding: '10px 12px' }}>{r.transactions?.shops?.name || '—'}</td>
                                <td style={{ padding: '10px 12px', color: '#475569' }}>{r.agent_name}</td>
                                <td style={{ padding: '10px 12px' }}>
                                  <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', backgroundColor: r.return_type === 'return' ? '#dbeafe' : '#fee2e2', color: r.return_type === 'return' ? '#1d4ed8' : '#dc2626' }}>
                                    {r.return_type === 'return' ? '↩ Return' : '⚠️ Damage'}
                                  </span>
                                </td>
                                <td style={{ padding: '10px 12px', maxWidth: '200px' }}>
                                  {(r.return_items || []).length === 0 ? <span style={{ color: '#94a3b8' }}>—</span> : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                      {r.return_items.map((item, i) => (
                                        <span key={i} style={{ fontSize: '12px', color: '#334155' }}>
                                          {item.product_name} × {item.quantity}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </td>
                                <td style={{ padding: '10px 12px', color: '#64748b', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.reason || '—'}</td>
                                <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 'bold', color: r.return_type === 'return' ? '#2563eb' : '#dc2626' }}>₹{parseFloat(r.total_credit || 0).toLocaleString('en-IN')}</td>
                              </tr>
                            ))}</tbody>
                          </table>
                          </div>
                        </>
                      )}
                    </div>

                  </div>
  );
}
