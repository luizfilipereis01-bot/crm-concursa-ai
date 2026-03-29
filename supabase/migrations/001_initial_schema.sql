-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================
-- PROFILES
-- =============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('gerente', 'vendedor')),
  avatar_url TEXT,
  is_online BOOLEAN DEFAULT false,
  last_seen_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- LEAD SOURCES
-- =============================================
CREATE TABLE lead_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  icon TEXT,
  color TEXT,
  is_active BOOLEAN DEFAULT true,
  webhook_token TEXT UNIQUE DEFAULT gen_random_uuid()::text,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- FUNNEL STAGES
-- =============================================
CREATE TABLE funnel_stages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  position INT NOT NULL,
  color TEXT NOT NULL,
  is_won BOOLEAN DEFAULT false,
  is_lost BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- LEADS
-- =============================================
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  source_id UUID REFERENCES lead_sources(id),
  stage_id UUID REFERENCES funnel_stages(id),
  assigned_to UUID REFERENCES profiles(id),
  value DECIMAL(10,2) DEFAULT 0,
  notes TEXT,
  tags TEXT[],
  metadata JSONB DEFAULT '{}',
  lost_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  last_interaction_at TIMESTAMPTZ
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_leads_updated_at
  BEFORE UPDATE ON leads
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- LEAD HISTORY
-- =============================================
CREATE TABLE lead_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  from_stage_id UUID REFERENCES funnel_stages(id),
  to_stage_id UUID REFERENCES funnel_stages(id),
  moved_by UUID REFERENCES profiles(id),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- ACTIVITIES
-- =============================================
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id),
  type TEXT NOT NULL CHECK (type IN ('nota', 'ligacao', 'email', 'whatsapp', 'reuniao', 'tarefa', 'sistema')),
  content TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- LEAD DISTRIBUTION RULES
-- =============================================
CREATE TABLE lead_distribution_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mode TEXT NOT NULL CHECK (mode IN ('round_robin', 'manual', 'by_source')),
  source_id UUID REFERENCES lead_sources(id),
  assigned_to UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE funnel_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_distribution_rules ENABLE ROW LEVEL SECURITY;

-- Helper function to get user role
CREATE OR REPLACE FUNCTION get_user_role(user_id UUID)
RETURNS TEXT AS $$
  SELECT role FROM profiles WHERE id = user_id;
$$ LANGUAGE sql SECURITY DEFINER;

-- PROFILES policies
CREATE POLICY "profiles_select_all" ON profiles
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid());

CREATE POLICY "profiles_insert_gerente" ON profiles
  FOR INSERT TO authenticated
  WITH CHECK (get_user_role(auth.uid()) = 'gerente');

CREATE POLICY "profiles_delete_gerente" ON profiles
  FOR DELETE TO authenticated
  USING (get_user_role(auth.uid()) = 'gerente');

-- LEAD SOURCES policies
CREATE POLICY "lead_sources_select_all" ON lead_sources
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "lead_sources_modify_gerente" ON lead_sources
  FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) = 'gerente')
  WITH CHECK (get_user_role(auth.uid()) = 'gerente');

-- FUNNEL STAGES policies
CREATE POLICY "funnel_stages_select_all" ON funnel_stages
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "funnel_stages_modify_gerente" ON funnel_stages
  FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) = 'gerente')
  WITH CHECK (get_user_role(auth.uid()) = 'gerente');

-- LEADS policies
CREATE POLICY "leads_select_gerente" ON leads
  FOR SELECT TO authenticated
  USING (get_user_role(auth.uid()) = 'gerente');

CREATE POLICY "leads_select_vendedor" ON leads
  FOR SELECT TO authenticated
  USING (
    get_user_role(auth.uid()) = 'vendedor'
    AND assigned_to = auth.uid()
  );

CREATE POLICY "leads_insert_all" ON leads
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "leads_update_gerente" ON leads
  FOR UPDATE TO authenticated
  USING (get_user_role(auth.uid()) = 'gerente');

CREATE POLICY "leads_update_vendedor" ON leads
  FOR UPDATE TO authenticated
  USING (
    get_user_role(auth.uid()) = 'vendedor'
    AND assigned_to = auth.uid()
  );

CREATE POLICY "leads_delete_gerente" ON leads
  FOR DELETE TO authenticated
  USING (get_user_role(auth.uid()) = 'gerente');

-- LEAD HISTORY policies
CREATE POLICY "lead_history_select_gerente" ON lead_history
  FOR SELECT TO authenticated
  USING (get_user_role(auth.uid()) = 'gerente');

CREATE POLICY "lead_history_select_vendedor" ON lead_history
  FOR SELECT TO authenticated
  USING (
    get_user_role(auth.uid()) = 'vendedor'
    AND EXISTS (
      SELECT 1 FROM leads
      WHERE leads.id = lead_history.lead_id
      AND leads.assigned_to = auth.uid()
    )
  );

CREATE POLICY "lead_history_insert_all" ON lead_history
  FOR INSERT TO authenticated WITH CHECK (true);

-- ACTIVITIES policies
CREATE POLICY "activities_select_gerente" ON activities
  FOR SELECT TO authenticated
  USING (get_user_role(auth.uid()) = 'gerente');

CREATE POLICY "activities_select_vendedor" ON activities
  FOR SELECT TO authenticated
  USING (
    get_user_role(auth.uid()) = 'vendedor'
    AND EXISTS (
      SELECT 1 FROM leads
      WHERE leads.id = activities.lead_id
      AND leads.assigned_to = auth.uid()
    )
  );

CREATE POLICY "activities_insert_all" ON activities
  FOR INSERT TO authenticated WITH CHECK (true);

-- LEAD DISTRIBUTION RULES policies
CREATE POLICY "distribution_rules_all" ON lead_distribution_rules
  FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) = 'gerente')
  WITH CHECK (get_user_role(auth.uid()) = 'gerente');

CREATE POLICY "distribution_rules_select_all" ON lead_distribution_rules
  FOR SELECT TO authenticated USING (true);

-- Enable Realtime for relevant tables
ALTER PUBLICATION supabase_realtime ADD TABLE leads;
ALTER PUBLICATION supabase_realtime ADD TABLE profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE activities;
