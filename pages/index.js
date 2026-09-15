import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';

export default function LandingPage() {
  const router = useRouter();
  const [vanCount, setVanCount] = useState(5);
  const [ordersPerDay, setOrdersPerDay] = useState(40);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Calculate ROI estimation
  const hoursSavedPerMonth = Math.round(vanCount * 18);
  const rupeesSavedPerMonth = Math.round(vanCount * ordersPerDay * 350);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-slate-950">
      <Head>
        <title>EasyTrack | Next-Gen Distribution & Van Sales Platform</title>
        <meta name="description" content="Streamline field sales, van load tracking, beat route planning, and offline order processing with EasyTrack." />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Background Ambient Glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl"></div>
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-blue-500/15 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 left-1/3 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"></div>
      </div>

      {/* Header / Navbar */}
      <nav className="relative z-10 max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-slate-800/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center font-black text-slate-950 text-xl shadow-lg shadow-emerald-500/20">
            ET
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-white">Easy<span className="text-emerald-400">Track</span></span>
            <span className="hidden sm:inline-block ml-2 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
              v2.5 Enterprise
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/login"
            className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all shadow-lg shadow-emerald-500/25 active:scale-95"
          >
            Launch Platform →
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative z-10 max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-xs text-emerald-400 font-medium mb-8 backdrop-blur-md">
          <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
          Built for Wholesale Distributors, FMCG & Field Sales Teams
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.15]">
          Field Sales & Van Load Management <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-blue-400 bg-clip-text text-transparent">Made Effortless</span>
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto font-normal leading-relaxed">
          Empower field agents to book orders offline, manage van inventory down to batch dates, enforce credit limits automatically, and optimize delivery routes.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-base shadow-xl shadow-emerald-500/25 transition-all transform hover:-translate-y-0.5 active:scale-95"
          >
            Start Free Business Demo
          </Link>
          <Link
            href="/agent"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/80 font-semibold text-base transition-all backdrop-blur-md"
          >
            📱 Explore Agent Mobile View
          </Link>
        </div>

        {/* Live Interactive Preview Card */}
        <div className="mt-16 relative max-w-5xl mx-auto p-4 rounded-2xl bg-gradient-to-b from-slate-800/40 to-slate-900/60 border border-slate-800 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-800 px-2 text-xs text-slate-500">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
            </div>
            <span className="ml-2 font-mono text-slate-400">easytrack-app.internal/dashboard</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-left">
            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
              <span className="text-xs text-slate-400 font-medium block">Today&apos;s Gross Sales</span>
              <span className="text-2xl font-bold text-white mt-1 block">₹1,42,850</span>
              <span className="text-[11px] text-emerald-400 font-medium mt-1 inline-block">↑ +14.2% vs yesterday</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
              <span className="text-xs text-slate-400 font-medium block">Active Van Loads</span>
              <span className="text-2xl font-bold text-teal-400 mt-1 block">12 Vans</span>
              <span className="text-[11px] text-slate-400 mt-1 inline-block">Batch Expiry Tracked</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
              <span className="text-xs text-slate-400 font-medium block">Offline Pending Sync</span>
              <span className="text-2xl font-bold text-amber-400 mt-1 block">0 Items</span>
              <span className="text-[11px] text-emerald-400 font-medium mt-1 inline-block">✓ Auto-Synced</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
              <span className="text-xs text-slate-400 font-medium block">Credit Limit Blocked</span>
              <span className="text-2xl font-bold text-purple-400 mt-1 block">3 Shops</span>
              <span className="text-[11px] text-slate-400 mt-1 inline-block">Auto-Trigger Active</span>
            </div>
          </div>
        </div>
      </header>

      {/* Feature Grid */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-slate-800/60">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Engineered for Modern Distribution Networks
          </h2>
          <p className="mt-4 text-slate-400 text-base">
            Eliminate inventory leakage, prevent overdue debt, and keep field teams moving regardless of network connectivity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all group hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center text-2xl font-bold mb-6 group-hover:scale-110 transition-transform">
              📶
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Offline-First Engine</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Sales reps in remote villages can take orders, record payments, and print invoices without cellular signal. Data automatically syncs when signal returns.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all group hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center text-2xl font-bold mb-6 group-hover:scale-110 transition-transform">
              🚚
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Van Load & Batch Expiry</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Assign stock into specific delivery vans with precise batch numbers and manufacturing/expiry dates to prevent perishable goods loss.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all group hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center text-2xl font-bold mb-6 group-hover:scale-110 transition-transform">
              🗺️
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Beat Route Optimization</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Plan daily beat schedules using interactive Leaflet GPS mapping. Direct agents on optimal routes to maximize daily shop visit throughput.
            </p>
          </div>

          {/* Card 4 */}
          <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all group hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center text-2xl font-bold mb-6 group-hover:scale-110 transition-transform">
              💳
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Automated Credit Triggers</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Set store-specific credit limits. Automated triggers block new order placement for overdue accounts until payment is recorded.
            </p>
          </div>

          {/* Card 5 */}
          <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all group hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center text-2xl font-bold mb-6 group-hover:scale-110 transition-transform">
              💰
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Shop-Specific Custom Pricing</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Override standard catalogue prices for VIP retail outlets or high-volume wholesale buyers with customized price tier matrices.
            </p>
          </div>

          {/* Card 6 */}
          <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all group hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center text-2xl font-bold mb-6 group-hover:scale-110 transition-transform">
              🤖
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Owner AI Assistant</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Ask natural language questions about your business performance, low-stock items, top-performing agents, and revenue predictions.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive ROI Calculator */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 py-16 mb-20">
        <div className="p-8 sm:p-12 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl relative overflow-hidden">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold block mb-2">ROI Calculator</span>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4">Calculate Your Monthly Distribution Savings</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                See how much time and money EasyTrack saves your fleet through route optimization, automated credit enforcement, and zero data entry errors.
              </p>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1.5 font-medium">
                    <span>Number of Delivery Vans:</span>
                    <span className="text-emerald-400 font-bold">{vanCount} Vans</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={vanCount}
                    onChange={(e) => setVanCount(Number(e.target.value))}
                    className="w-full accent-emerald-500 bg-slate-800"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1.5 font-medium">
                    <span>Average Shop Orders / Day:</span>
                    <span className="text-emerald-400 font-bold">{ordersPerDay} Orders</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="150"
                    step="5"
                    value={ordersPerDay}
                    onChange={(e) => setOrdersPerDay(Number(e.target.value))}
                    className="w-full accent-emerald-500 bg-slate-800"
                  />
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800/80 text-center space-y-6">
              <div>
                <span className="text-xs text-slate-400 block font-medium">Estimated Time Saved / Month</span>
                <span className="text-4xl font-extrabold text-teal-400 mt-1 block">{mounted ? hoursSavedPerMonth : 90} Hours</span>
              </div>
              <div className="pt-4 border-t border-slate-800">
                <span className="text-xs text-slate-400 block font-medium">Estimated Additional Revenue Protected</span>
                <span className="text-4xl font-extrabold text-emerald-400 mt-1 block">₹{mounted ? rupeesSavedPerMonth.toLocaleString('en-IN') : '70,000'}</span>
              </div>
              <Link
                href="/login"
                className="block w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-all"
              >
                Claim Your Efficiency Upgrade →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-900 bg-slate-950 py-12 px-6 text-center text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-emerald-500 text-slate-950 font-bold flex items-center justify-center text-xs">ET</div>
            <span className="font-semibold text-slate-300">EasyTrack Platform</span>
            <span>© 2026. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-6">
            <Link href="/login" className="hover:text-slate-300 transition-colors">Owner Login</Link>
            <Link href="/agent" className="hover:text-slate-300 transition-colors">Agent App</Link>
            <Link href="/super-admin" className="hover:text-slate-300 transition-colors">Super Admin</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}