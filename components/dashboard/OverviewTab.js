import React from 'react';
import StatWidget from '../ui/StatWidget';
import StickyKpiBar from '../ui/StickyKpiBar';
import ChartView from './DashboardCharts';
import Card from '../ui/Card';

export default function OverviewTab({
  financials,
  dateRange,
  setDateRange,
  customFrom,
  setCustomFrom,
  customTo,
  setCustomTo,
  chartType,
  setChartType,
  t
}) {
  return (
    <div className="space-y-6">
      {/* Sticky KPI Bar */}
      <StickyKpiBar
        totalSales={financials.totalSales}
        totalCollected={financials.totalCollected}
        totalOutstanding={financials.totalOutstanding}
      />

      {/* Date Range Selector & Quick Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">📅 Range:</span>
          {['today', 'week', 'month', 'custom'].map((mode) => (
            <button
              key={mode}
              onClick={() => setDateRange(mode)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                dateRange === mode
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300'
              }`}
            >
              {mode === 'today' && 'Today'}
              {mode === 'week' && 'This Week'}
              {mode === 'month' && 'This Month'}
              {mode === 'custom' && 'Custom'}
            </button>
          ))}
        </div>

        {dateRange === 'custom' && (
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={customFrom}
              onChange={(e) => setCustomFrom(e.target.value)}
              className="px-2.5 py-1 text-xs border rounded-lg border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="date"
              value={customTo}
              onChange={(e) => setCustomTo(e.target.value)}
              className="px-2.5 py-1 text-xs border rounded-lg border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}

        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">📊 View:</span>
          <button
            onClick={() => setChartType('bar')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg ${
              chartType === 'bar' ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
            }`}
          >
            7-Day Bar
          </button>
          <button
            onClick={() => setChartType('line')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg ${
              chartType === 'line' ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
            }`}
          >
            30-Day Trend
          </button>
        </div>
      </div>

      {/* Primary Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card title="📈 Revenue & Sales Performance" className="h-full">
            <ChartView chartType={chartType} data={financials.dailyTrend || []} />
          </Card>
        </div>

        <div className="space-y-4">
          <StatWidget
            title="Total Revenue"
            value={`₹${financials.totalSales.toLocaleString('en-IN')}`}
            change="+12% from last week"
            type="success"
          />
          <StatWidget
            title="Collected Amount"
            value={`₹${financials.totalCollected.toLocaleString('en-IN')}`}
            type="info"
          />
          <StatWidget
            title="Outstanding Credit"
            value={`₹${financials.totalOutstanding.toLocaleString('en-IN')}`}
            type={financials.totalOutstanding > 50000 ? 'warning' : 'neutral'}
          />
        </div>
      </div>

      {/* Payment Modes Breakdown & Defaulter Watchlist */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="💳 Payment Methods Breakdown">
          <div className="space-y-3 pt-2">
            <div className="flex justify-between items-center text-sm p-2.5 bg-slate-50 dark:bg-slate-800 rounded-lg">
              <span className="font-medium text-slate-700 dark:text-slate-300">💵 Cash Collections</span>
              <span className="font-bold text-emerald-600">₹{(financials.cashCollected || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center text-sm p-2.5 bg-slate-50 dark:bg-slate-800 rounded-lg">
              <span className="font-medium text-slate-700 dark:text-slate-300">📲 UPI / Digital</span>
              <span className="font-bold text-blue-600">₹{(financials.upiCollected || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center text-sm p-2.5 bg-slate-50 dark:bg-slate-800 rounded-lg">
              <span className="font-medium text-slate-700 dark:text-slate-300">🏦 Cheque / Bank</span>
              <span className="font-bold text-amber-600">₹{(financials.chequeCollected || 0).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </Card>

        <Card title="⚠️ Overdue Accounts Watchlist">
          {(!financials.defaulterList || financials.defaulterList.length === 0) ? (
            <p className="text-xs text-slate-400 py-4 text-center">✅ No accounts currently exceeding credit terms.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-700 max-h-48 overflow-y-auto">
              {financials.defaulterList.map((shop, i) => (
                <div key={i} className="py-2 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 block">{shop.shop_name}</span>
                    <span className="text-slate-400">{shop.agent_name || 'Unassigned'}</span>
                  </div>
                  <span className="font-bold text-red-600">₹{parseFloat(shop.outstanding).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
