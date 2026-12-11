import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

// Custom tooltip for charts
const ChartTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ backgroundColor: '#0f172a', padding: '10px 14px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
        <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#94a3b8' }}>{label}</p>
        <p style={{ margin: '0', fontSize: '14px', fontWeight: 'bold', color: '#4ade80' }}>
          ₹{parseFloat(payload[0].value).toLocaleString('en-IN')}
        </p>
      </div>
    );
  }
  return null;
};

// Chart component
export default function ChartView({ chartType, data }) {
  const last7 = data.slice(-7);
  const last30 = data.slice(-30);

  if (chartType === 'bar') {
    // Fill missing days with 0 for last 7 days
    const today = new Date();
    const days7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      const found = last7.find(x => x.label === label);
      days7.push({ label, sales: found ? found.sales : 0 });
    }
    return (
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={days7} margin={{ top: 10, right: 10, left: 10, bottom: 5 }} barSize={36}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false}
            tickFormatter={v => v >= 1000 ? `₹${(v/1000).toFixed(0)}k` : `₹${v}`} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f8fafc' }} />
          <Bar dataKey="sales" fill="#2563eb" radius={[6, 6, 0, 0]}
            label={{ position: 'top', fontSize: 10, fill: '#64748b',
              formatter: v => v > 0 ? `₹${v >= 1000 ? (v/1000).toFixed(1)+'k' : v}` : '' }} />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  // Line chart — 30 days
  const today = new Date();
  const days30 = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    const found = last30.find(x => x.label === label);
    days30.push({ label, sales: found ? found.sales : 0 });
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={days30} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
        <defs>
          <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15}/>
            <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false}
          interval={4} />
        <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false}
          tickFormatter={v => v >= 1000 ? `₹${(v/1000).toFixed(0)}k` : `₹${v}`} />
        <Tooltip content={<ChartTooltip />} />
        <Area type="monotone" dataKey="sales" stroke="#2563eb" strokeWidth={2}
          fill="url(#salesGrad)" dot={{ r: 3, fill: '#2563eb', strokeWidth: 0 }}
          activeDot={{ r: 5, fill: '#2563eb' }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
