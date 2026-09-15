-- Migration 019: Create organizations table & add status column to profiles
-- Run in Supabase SQL Editor

-- 1. Ensure status column on profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active';

-- 2. Ensure organizations table exists
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  owner_email TEXT NOT NULL,
  plan_tier TEXT DEFAULT 'starter',
  max_agents INT DEFAULT 5,
  status TEXT DEFAULT 'active',
  trial_ends_at TIMESTAMPTZ,
  features JSONB DEFAULT '{"enable_route_map": true, "enable_custom_invoices": true, "enable_whatsapp": true, "enable_credit_engine": true, "enable_custom_pricing": true, "enable_leave_attendance": true}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "organizations_select_policy" ON organizations FOR SELECT TO authenticated USING (true);
CREATE POLICY "organizations_insert_policy" ON organizations FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "organizations_update_policy" ON organizations FOR UPDATE TO authenticated USING (true);
CREATE POLICY "organizations_delete_policy" ON organizations FOR DELETE TO authenticated USING (true);
