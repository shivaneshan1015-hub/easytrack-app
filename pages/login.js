import { useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useRouter } from 'next/router';
import Head from 'next/head';

import Logo from '../components/Logo';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useLanguage } from '../lib/i18n';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotMessage, setForgotMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (mode === 'register') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName, role: 'owner' } }
        });
        if (signUpError) throw signUpError;
        if (data.user) {
          await supabase.from('profiles').upsert([{
            id: data.user.id,
            full_name: fullName,
            email,
            role: 'owner'
          }]);
          if (data.session) {
            router.push('/dashboard');
          } else {
            setForgotMessage(`✅ Account created! Check your inbox at ${email} to confirm and activate your account.`);
          }
        }
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;

        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single();

        if (profile?.role === 'agent') {
          router.push('/agent');
        } else if (profile?.role === 'super_admin') {
          router.push('/super-admin');
        } else {
          router.push('/dashboard');
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!email.trim()) return setError('Please enter your email address first.');
    setIsLoading(true);
    setError('');
    setForgotMessage('');
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/confirm`,
      });
      if (error) throw error;
      setForgotMessage(`✅ Password reset link sent to ${email}. Check your inbox.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>EasyTrack — Sign In to Platform</title>
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </Head>

      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col md:flex-row antialiased selection:bg-emerald-500 selection:text-slate-950">
        
        {/* Left Branding Panel */}
        <div className="hidden md:flex flex-1 relative bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-12 lg:p-16 flex-col justify-between overflow-hidden border-r border-slate-800/80">
          
          {/* Decorative Glow Elements */}
          <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute bottom-0 right-0 translate-x-1/3 translate-y-1/3 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

          {/* Logo & Brand Bar */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center font-black text-slate-950 text-xl shadow-lg shadow-emerald-500/20">
                ET
              </div>
              <span className="text-2xl font-bold tracking-tight text-white">Easy<span className="text-emerald-400">Track</span></span>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-800/80 text-slate-300 border border-slate-700/60">
              Enterprise v2.5
            </span>
          </div>

          {/* Hero Highlight */}
          <div className="relative z-10 max-w-lg my-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Field Sales & Distribution Platform
            </div>

            <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Distribution & Field Operations <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">Made Simple.</span>
            </h1>

            <p className="text-slate-400 text-base leading-relaxed">
              Manage van load batch tracking, field agent route plans, automated credit limits, and real-time sales invoicing with offline auto-syncing.
            </p>

            {/* Feature Pills Grid */}
            <div className="grid grid-cols-2 gap-3 pt-4">
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 backdrop-blur-md flex items-center gap-3">
                <span className="text-lg">📶</span>
                <span className="text-xs font-medium text-slate-300">Offline Auto-Sync</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 backdrop-blur-md flex items-center gap-3">
                <span className="text-lg">🚚</span>
                <span className="text-xs font-medium text-slate-300">Van Load Expiry</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 backdrop-blur-md flex items-center gap-3">
                <span className="text-lg">🗺️</span>
                <span className="text-xs font-medium text-slate-300">Beat Route Maps</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 backdrop-blur-md flex items-center gap-3">
                <span className="text-lg">💳</span>
                <span className="text-xs font-medium text-slate-300">Credit Limit Block</span>
              </div>
            </div>
          </div>

          {/* Bottom Footer Note */}
          <div className="relative z-10 text-xs text-slate-500 flex items-center justify-between pt-6 border-t border-slate-900">
            <span>© 2026 EasyTrack Technologies</span>
            <span>Trusted by Wholesalers Nationwide</span>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="w-full md:w-[480px] lg:w-[540px] bg-slate-900/90 flex flex-col justify-between p-6 sm:p-10 lg:p-12 relative">
          
          <div className="flex items-center justify-between mb-8">
            <div className="md:hidden flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center font-black text-slate-950 text-sm">ET</div>
              <span className="font-bold text-white">EasyTrack</span>
            </div>
            <div className="ml-auto">
              <LanguageSwitcher />
            </div>
          </div>

          <div className="w-full max-w-md mx-auto my-auto space-y-6">
            
            {/* Header / Mode Toggle Tabs */}
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {mode === 'login' && 'Welcome Back'}
                {mode === 'register' && 'Create Account'}
                {mode === 'forgot' && 'Reset Password'}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {mode === 'login' && 'Sign in to access your dashboard & agent tools.'}
                {mode === 'register' && 'Set up your distributor workspace in seconds.'}
                {mode === 'forgot' && 'We will send a reset link to your email address.'}
              </p>
            </div>

            {/* Error & Success Messages */}
            {error && (
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium flex items-center gap-2">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}
            {forgotMessage && (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                {forgotMessage}
              </div>
            )}

            {mode !== 'forgot' && (
              <>
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-slate-200 text-sm font-semibold flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                    <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9c1.7-1.56 2.7-3.87 2.7-6.62z" />
                    <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.81.54-1.85.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.98v2.33A9 9 0 0 0 9 18z" />
                    <path fill="#FBBC05" d="M3.95 10.7A5.4 5.4 0 0 1 3.67 9c0-.59.1-1.17.28-1.7V4.97H.98A9 9 0 0 0 0 9c0 1.45.35 2.83.98 4.03l2.97-2.33z" />
                    <path fill="#EA4335" d="M9 3.58c1.32 0 2.51.46 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .98 4.97L3.95 7.3C4.66 5.17 6.65 3.58 9 3.58z" />
                  </svg>
                  Continue with Google
                </button>

                <div className="relative flex items-center justify-center my-4">
                  <div className="border-t border-slate-800 w-full"></div>
                  <span className="bg-slate-900 px-3 text-xs text-slate-500 uppercase tracking-wider font-semibold absolute">or email</span>
                </div>
              </>
            )}

            {/* Forms */}
            {mode === 'forgot' ? (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all active:scale-[0.98] disabled:opacity-50"
                >
                  {isLoading ? 'Sending Link...' : '→ Send Reset Link'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'register' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full Name</label>
                    <input
                      type="text"
                      placeholder="John Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-semibold text-slate-300">Password</label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => setMode('forgot')}
                        className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 text-sm p-1"
                    >
                      {showPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all active:scale-[0.98] disabled:opacity-50"
                >
                  {isLoading
                    ? 'Please wait...'
                    : mode === 'login' ? '→ Sign In to Platform' : '→ Create Workspace Account'}
                </button>
              </form>
            )}

            {/* Mode Switching Link */}
            <div className="text-center text-xs text-slate-400 pt-2">
              {mode === 'login' && (
                <p>
                  Don&apos;t have an account?{' '}
                  <button
                    onClick={() => { setMode('register'); setError(''); }}
                    className="text-emerald-400 hover:text-emerald-300 font-semibold underline underline-offset-4"
                  >
                    Register here
                  </button>
                </p>
              )}
              {mode === 'register' && (
                <p>
                  Already have an account?{' '}
                  <button
                    onClick={() => { setMode('login'); setError(''); }}
                    className="text-emerald-400 hover:text-emerald-300 font-semibold underline underline-offset-4"
                  >
                    Sign in
                  </button>
                </p>
              )}
              {mode === 'forgot' && (
                <p>
                  Remember your password?{' '}
                  <button
                    onClick={() => { setMode('login'); setError(''); setForgotMessage(''); }}
                    className="text-emerald-400 hover:text-emerald-300 font-semibold underline underline-offset-4"
                  >
                    Back to Sign In
                  </button>
                </p>
              )}
            </div>

            {/* Role Note */}
            {mode === 'login' && (
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-400 leading-relaxed">
                <span className="text-emerald-400 font-semibold">Note for Field Agents:</span> Use your assigned email & password. You will be routed to the mobile Agent Portal automatically.
              </div>
            )}

          </div>

          <div className="text-center text-[11px] text-slate-600 mt-6">
            Protected by Supabase Enterprise Auth &amp; SSL Encryption.
          </div>

        </div>
      </div>
    </>
  );
}