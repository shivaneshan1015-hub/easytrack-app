-- EasyTrack Migration 020: Van Load System Enhancements
-- FEFO tracking, Loading Templates, Inter-Van Transfers, Gate-Pass Manifest & EOD Reconciliation

-- 1. Add batch_number and expiry_date columns to van_loads if missing
ALTER TABLE van_loads ADD COLUMN IF NOT EXISTS batch_number TEXT;
ALTER TABLE van_loads ADD COLUMN IF NOT EXISTS expiry_date DATE;

-- 2. Create van_load_templates table for 1-click loading presets
CREATE TABLE IF NOT EXISTS van_load_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_name TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of { product_id, product_name, default_qty }
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Create van_transfers table for inter-van stock transfers on the road
CREATE TABLE IF NOT EXISTS van_transfers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_agent TEXT NOT NULL,
  to_agent TEXT NOT NULL,
  product_id UUID REFERENCES products(id),
  product_name TEXT NOT NULL,
  batch_number TEXT,
  expiry_date DATE,
  quantity INT NOT NULL CHECK (quantity > 0),
  status TEXT DEFAULT 'pending', -- 'pending' | 'accepted' | 'rejected'
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- RLS Policies
ALTER TABLE van_load_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "van_load_templates_all" ON van_load_templates FOR ALL TO authenticated USING (true) WITH CHECK (true);

ALTER TABLE van_transfers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "van_transfers_all" ON van_transfers FOR ALL TO authenticated USING (true) WITH CHECK (true);
