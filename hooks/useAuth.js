import { useState, useEffect, createContext, useContext } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useRouter } from 'next/router';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const AuthContext = createContext(null);

// ─── Provider ────────────────────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null); // { role: 'owner' | 'dispatcher' | 'agent', status: 'active' | 'suspended', ... }
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Resolve current session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
      else setLoading(false);
    });

    // 2. Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
      else { setProfile(null); setLoading(false); }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId) {
    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (data) {
      setProfile(data);
      try { localStorage.setItem('et_profile_cache_v1', JSON.stringify({ userId, profile: data })); } catch (_) {}
    } else if (error?.code === 'PGRST116') {
      try { localStorage.removeItem('et_profile_cache_v1'); } catch (_) {}
      setProfile(null);
    } else {
      let cached = null;
      try { cached = JSON.parse(localStorage.getItem('et_profile_cache_v1') || 'null'); } catch (_) {}
      setProfile(cached && cached.userId === userId ? cached.profile : null);
    }
    setLoading(false);
  }

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    try { localStorage.removeItem('et_profile_cache_v1'); } catch (_) {}
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signOut, supabase }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}

// ─── HOC: withAuth ────────────────────────────────────────────────────────────
export function withAuth(Component, allowedRoles = []) {
  return function ProtectedPage(props) {
    const { user, profile, loading, signOut } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (loading) return;
      if (!user) { router.replace('/login'); return; }
      if (allowedRoles.length > 0 && !allowedRoles.includes(profile?.role)) {
        if (profile?.role === 'agent') router.replace('/agent');
        else if (profile?.role === 'super_admin') router.replace('/super-admin');
        else router.replace('/login');
      }
    }, [user, profile, loading, router]);

    if (loading || !user) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', backgroundColor: '#0f172a', fontFamily: 'sans-serif', color: '#94a3b8', fontSize: 15 }}>
          Loading EasyTrack...
        </div>
      );
    }

    // Account Suspended Gate (Applies to all non-super_admin accounts)
    if (profile?.status === 'suspended' && profile?.role !== 'super_admin') {
      return (
        <div style={{ minHeight: '100vh', backgroundColor: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          <div style={{ maxWidth: '440px', width: '100%', backgroundColor: '#1e293b', border: '1px solid #7f1d1d', borderRadius: '16px', padding: '36px 32px', textAlign: 'center', color: '#ffffff', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#7f1d1d', color: '#fca5a5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', margin: '0 auto 20px' }}>
              🚫
            </div>
            <h2 style={{ fontSize: '24px', fontWeight: '800', margin: '0 0 12px', color: '#fca5a5' }}>
              Subscription Suspended
            </h2>
            <p style={{ fontSize: '14px', color: '#cbd5e1', lineHeight: '1.6', margin: '0 0 24px' }}>
              Your business subscription plan has been suspended by the platform administrator. Access to the dashboard and agent tools is currently disabled.
            </p>
            <div style={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '10px', padding: '14px', fontSize: '13px', color: '#94a3b8', marginBottom: '24px', textAlign: 'left' }}>
              💡 <strong style={{ color: '#ffffff' }}>Need Help?</strong> Contact support or your administrator to renew or reactivate your EasyTrack subscription.
            </div>
            <button
              onClick={signOut}
              style={{ width: '100%', padding: '12px 20px', backgroundColor: '#dc2626', color: '#ffffff', border: 'none', borderRadius: '10px', fontWeight: '700', fontSize: '14px', cursor: 'pointer' }}
            >
              Sign Out
            </button>
          </div>
        </div>
      );
    }

    return <Component {...props} />;
  };
}