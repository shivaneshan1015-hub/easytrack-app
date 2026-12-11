-- EasyTrack: idempotency keys for actions replayed from the agent's offline queue.
-- A replay of the same client_ref must never create a duplicate row.

-- shop_visits: older notes say this table may be missing from the live DB; create it if so.
CREATE TABLE IF NOT EXISTS shop_visits (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_name TEXT        NOT NULL,
  shop_id    UUID        NOT NULL,
  shop_name  TEXT,
  outcome    TEXT        NOT NULL DEFAULT 'visited',
  note       TEXT,
  latitude   DOUBLE PRECISION,
  longitude  DOUBLE PRECISION,
  visited_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE shop_visits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "shop_visits_select_staff_or_self" ON shop_visits;
CREATE POLICY "shop_visits_select_staff_or_self" ON shop_visits
  FOR SELECT TO authenticated
  USING (
    agent_name = (SELECT full_name FROM profiles WHERE id = auth.uid())
    OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'dispatcher'))
  );
-- Inserts are done by /api/agent/check-in with the service role (bypasses RLS).

ALTER TABLE shop_visits ADD COLUMN IF NOT EXISTS client_ref TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_shop_visits_client_ref
  ON shop_visits (client_ref) WHERE client_ref IS NOT NULL;

ALTER TABLE agent_expenses ADD COLUMN IF NOT EXISTS client_ref TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_agent_expenses_client_ref
  ON agent_expenses (client_ref) WHERE client_ref IS NOT NULL;
