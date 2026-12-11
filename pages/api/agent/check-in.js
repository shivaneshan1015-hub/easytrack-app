import { createClient } from '@supabase/supabase-js';

const anonClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const serviceClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  const { data: { user }, error: authErr } = await anonClient.auth.getUser(token);
  if (authErr || !user) return res.status(401).json({ error: 'Unauthorized' });

  // Identity comes from the verified token, never from the request body
  const { data: callerProfile } = await serviceClient
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single();
  const agent_name = callerProfile?.full_name;

  const { shop_id, shop_name, outcome, note, latitude, longitude, client_ref, visited_at } = req.body;
  if (!agent_name || !shop_id) return res.status(400).json({ error: 'agent_name and shop_id are required' });

  // Queued (offline) check-ins carry their original time; accept it only if it is sane.
  let visitedAt = new Date();
  if (visited_at) {
    const t = new Date(visited_at);
    const age = Date.now() - t.getTime();
    if (!isNaN(t.getTime()) && age > -5 * 60 * 1000 && age < 7 * 24 * 60 * 60 * 1000) visitedAt = t;
  }

  const row = {
    agent_name,
    shop_id,
    shop_name,
    outcome: outcome || 'visited',
    note: note || null,
    latitude: latitude || null,
    longitude: longitude || null,
    visited_at: visitedAt.toISOString(),
  };
  if (typeof client_ref === 'string' && client_ref) row.client_ref = client_ref;

  let { error } = await serviceClient.from('shop_visits').insert([row]);
  // Migration 022 not applied yet: retry without the idempotency column.
  if (error && /client_ref/.test(error.message || '')) {
    delete row.client_ref;
    ({ error } = await serviceClient.from('shop_visits').insert([row]));
  }
  if (error && error.code === '23505') return res.status(200).json({ success: true, duplicate: true });
  if (error) return res.status(500).json({ error: 'Could not save check-in' });
  return res.status(200).json({ success: true });
}
