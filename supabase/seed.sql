-- =============================================
-- SEED DATA FOR CONCURSA AI CRM
-- =============================================

-- NOTE: Auth users must be created via Supabase Dashboard or Admin API
-- This seed assumes the following auth.users UUIDs exist:
-- gerente:   '00000000-0000-0000-0000-000000000001'
-- vendedor1: '00000000-0000-0000-0000-000000000002'
-- vendedor2: '00000000-0000-0000-0000-000000000003'
-- vendedor3: '00000000-0000-0000-0000-000000000004'

-- Insert into auth.users (for local dev with supabase CLI)
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, role, aud)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'gerente@concursa.ai', crypt('Concursa@2024', gen_salt('bf')), now(), 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000002', 'carlos@concursa.ai', crypt('Concursa@2024', gen_salt('bf')), now(), 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000003', 'marina@concursa.ai', crypt('Concursa@2024', gen_salt('bf')), now(), 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000004', 'pedro@concursa.ai', crypt('Concursa@2024', gen_salt('bf')), now(), 'authenticated', 'authenticated')
ON CONFLICT (id) DO NOTHING;

-- Profiles
INSERT INTO profiles (id, full_name, email, role, is_online)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'Ana Costa', 'gerente@concursa.ai', 'gerente', true),
  ('00000000-0000-0000-0000-000000000002', 'Carlos Silva', 'carlos@concursa.ai', 'vendedor', true),
  ('00000000-0000-0000-0000-000000000003', 'Marina Santos', 'marina@concursa.ai', 'vendedor', false),
  ('00000000-0000-0000-0000-000000000004', 'Pedro Oliveira', 'pedro@concursa.ai', 'vendedor', true)
ON CONFLICT (id) DO NOTHING;

-- Funnel Stages
INSERT INTO funnel_stages (id, name, position, color) VALUES
  ('10000000-0000-0000-0000-000000000001', 'Novo Lead', 1, '#F3E600'),
  ('10000000-0000-0000-0000-000000000002', 'Primeiro Contato', 2, '#F87C56'),
  ('10000000-0000-0000-0000-000000000003', 'Qualificação', 3, '#6E6259'),
  ('10000000-0000-0000-0000-000000000004', 'Proposta Enviada', 4, '#3D3935'),
  ('10000000-0000-0000-0000-000000000005', 'Negociação', 5, '#F4633A'),
  ('10000000-0000-0000-0000-000000000006', 'Fechado Ganho', 6, '#22C55E'),
  ('10000000-0000-0000-0000-000000000007', 'Fechado Perdido', 7, '#BE531C')
ON CONFLICT (id) DO NOTHING;

UPDATE funnel_stages SET is_won = true WHERE id = '10000000-0000-0000-0000-000000000006';
UPDATE funnel_stages SET is_lost = true WHERE id = '10000000-0000-0000-0000-000000000007';

-- Lead Sources
INSERT INTO lead_sources (id, name, icon, color, webhook_token) VALUES
  ('20000000-0000-0000-0000-000000000001', 'Meta Ads', 'facebook', '#1877F2', 'token-meta-ads-2024'),
  ('20000000-0000-0000-0000-000000000002', 'Google Ads', 'search', '#4285F4', 'token-google-ads-2024'),
  ('20000000-0000-0000-0000-000000000003', 'Landing Page', 'globe', '#F3E600', 'token-landing-2024'),
  ('20000000-0000-0000-0000-000000000004', 'Indicação', 'users', '#22C55E', 'token-indicacao-2024'),
  ('20000000-0000-0000-0000-000000000005', 'WhatsApp Orgânico', 'message-circle', '#25D366', 'token-whatsapp-2024')
ON CONFLICT (id) DO NOTHING;

-- Distribution Rule (round_robin by default)
INSERT INTO lead_distribution_rules (mode) VALUES ('round_robin');

-- Leads (30 leads with realistic concurso data)
INSERT INTO leads (id, name, phone, email, source_id, stage_id, assigned_to, value, notes, tags, last_interaction_at, created_at)
VALUES
  -- Novo Lead (5)
  (gen_random_uuid(), 'Fernanda Alves', '+5511987654321', 'fernanda.alves@gmail.com', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 297.00, 'Interesse em concurso federal', ARRAY['concurso-federal'], now() - interval '2 hours', now() - interval '2 hours'),
  (gen_random_uuid(), 'Rafael Mendes', '+5521976543210', 'rafael.mendes@hotmail.com', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', 297.00, 'Concurso PM-SP', ARRAY['pm-sp'], now() - interval '5 hours', now() - interval '5 hours'),
  (gen_random_uuid(), 'Juliana Costa', '+5531965432109', 'ju.costa@gmail.com', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000004', 497.00, NULL, ARRAY['concurso-estadual', 'premium'], now() - interval '1 hour', now() - interval '1 hour'),
  (gen_random_uuid(), 'Bruno Ferreira', '+5541954321098', 'bruno.ferreira@yahoo.com.br', '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 297.00, 'Veio da landing page do INSS', ARRAY['inss'], now() - interval '30 minutes', now() - interval '30 minutes'),
  (gen_random_uuid(), 'Amanda Rodrigues', '+5551943210987', 'amanda.r@gmail.com', '20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000001', NULL, 297.00, NULL, ARRAY[]::text[], now() - interval '15 minutes', now() - interval '15 minutes'),

  -- Primeiro Contato (5)
  (gen_random_uuid(), 'Lucas Oliveira', '+5561932109876', 'lucas.oli@gmail.com', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002', 297.00, 'Muito interessado, aguardando retorno', ARRAY['concurso-federal'], now() - interval '6 hours', now() - interval '2 days'),
  (gen_random_uuid(), 'Priscila Santos', '+5571921098765', 'priscila.s@hotmail.com', '20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003', 497.00, 'Indicada pela Marina', ARRAY['indicacao', 'premium'], now() - interval '12 hours', now() - interval '3 days'),
  (gen_random_uuid(), 'Diego Carvalho', '+5581910987654', 'diego.carvalho@gmail.com', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000004', 297.00, NULL, ARRAY['receita-federal'], now() - interval '48 hours', now() - interval '4 days'),
  (gen_random_uuid(), 'Camila Pereira', '+5591899876543', 'camila.p@gmail.com', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002', 297.00, 'Concurso PM-RJ', ARRAY['pm-rj'], now() - interval '25 hours', now() - interval '3 days'),
  (gen_random_uuid(), 'Thiago Nascimento', '+5511888765432', 'thiago.n@outlook.com', '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003', 397.00, 'Servidor público buscando progressão', ARRAY['servidor-publico'], now() - interval '3 hours', now() - interval '5 days'),

  -- Qualificação (5)
  (gen_random_uuid(), 'Isabela Lima', '+5521877654321', 'isabela.lima@gmail.com', '20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004', 497.00, 'Tem experiência prévia, bom perfil', ARRAY['premium', 'indicacao'], now() - interval '2 hours', now() - interval '6 days'),
  (gen_random_uuid(), 'Marcelo Gomes', '+5531866543210', 'marcelo.gomes@gmail.com', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002', 297.00, 'Foco em concursos federais', ARRAY['concurso-federal'], now() - interval '4 hours', now() - interval '7 days'),
  (gen_random_uuid(), 'Larissa Martins', '+5541855432109', 'larissa.m@hotmail.com', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000003', 497.00, 'Professora querendo mudar área', ARRAY['premium', 'area-fiscal'], now() - interval '1 hour', now() - interval '8 days'),
  (gen_random_uuid(), 'Eduardo Sousa', '+5551844321098', 'edu.sousa@gmail.com', '20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004', 297.00, NULL, ARRAY['militar'], now() - interval '75 hours', now() - interval '9 days'),
  (gen_random_uuid(), 'Patricia Freitas', '+5561833210987', 'patricia.f@gmail.com', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002', 397.00, 'Estudando há 2 anos', ARRAY['concurso-federal'], now() - interval '50 hours', now() - interval '10 days'),

  -- Proposta Enviada (5)
  (gen_random_uuid(), 'Roberto Araújo', '+5571822109876', 'roberto.a@gmail.com', '20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000003', 497.00, 'Proposta anual enviada, aguardando aprovação', ARRAY['premium', 'anual'], now() - interval '24 hours', now() - interval '12 days'),
  (gen_random_uuid(), 'Vanessa Ribeiro', '+5581811098765', 'vanessa.r@hotmail.com', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004', 297.00, 'Proposta semestral', ARRAY['semestral'], now() - interval '8 hours', now() - interval '11 days'),
  (gen_random_uuid(), 'Felipe Barbosa', '+5591800987654', 'felipe.b@gmail.com', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000002', 997.00, 'Plano família - 3 pessoas', ARRAY['familia', 'premium'], now() - interval '3 hours', now() - interval '13 days'),
  (gen_random_uuid(), 'Renata Cavalcante', '+5511799876543', 'renata.c@gmail.com', '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000003', 497.00, NULL, ARRAY['anual'], now() - interval '30 hours', now() - interval '14 days'),
  (gen_random_uuid(), 'Anderson Teixeira', '+5521788765432', 'anderson.t@outlook.com', '20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004', 297.00, 'Pediu desconto, em análise', ARRAY['desconto'], now() - interval '6 hours', now() - interval '15 days'),

  -- Negociação (3)
  (gen_random_uuid(), 'Gabriela Cunha', '+5531777654321', 'gabi.cunha@gmail.com', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000002', 497.00, 'Negociando desconto de 10%', ARRAY['negociacao', 'premium'], now() - interval '2 hours', now() - interval '18 days'),
  (gen_random_uuid(), 'Henrique Pinto', '+5541766543210', 'henrique.p@gmail.com', '20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000003', 997.00, 'Quer parcelamento em 12x', ARRAY['parcelamento', 'familia'], now() - interval '4 hours', now() - interval '20 days'),
  (gen_random_uuid(), 'Tatiana Moura', '+5551755432109', 'tatiana.m@hotmail.com', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000004', 297.00, NULL, ARRAY['semestral'], now() - interval '1 hour', now() - interval '22 days'),

  -- Fechado Ganho (4)
  (gen_random_uuid(), 'Rodrigo Almeida', '+5561744321098', 'rodrigo.a@gmail.com', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000002', 497.00, 'Assinou plano anual!', ARRAY['anual', 'premium'], now() - interval '2 days', now() - interval '30 days'),
  (gen_random_uuid(), 'Aline Correia', '+5571733210987', 'aline.correia@gmail.com', '20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000003', 297.00, 'Pagamento aprovado', ARRAY['semestral'], now() - interval '3 days', now() - interval '25 days'),
  (gen_random_uuid(), 'Leandro Queiroz', '+5581722109876', 'leandro.q@gmail.com', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000004', 997.00, 'Plano família fechado', ARRAY['familia', 'premium'], now() - interval '4 days', now() - interval '28 days'),
  (gen_random_uuid(), 'Natalia Figueiredo', '+5591711098765', 'natalia.f@hotmail.com', '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000002', 297.00, NULL, ARRAY['semestral'], now() - interval '5 days', now() - interval '35 days'),

  -- Fechado Perdido (3)
  (gen_random_uuid(), 'Paulo Ramos', '+5511700987654', 'paulo.ramos@gmail.com', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000003', 0, 'Sem resposta após 3 tentativas', ARRAY[]::text[], now() - interval '10 days', now() - interval '40 days'),
  (gen_random_uuid(), 'Simone Vieira', '+5521699876543', 'simone.v@gmail.com', '20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000004', 0, 'Escolheu concorrente', ARRAY[]::text[], now() - interval '8 days', now() - interval '38 days'),
  (gen_random_uuid(), 'Alexandre Costa', '+5531688765432', 'alex.costa@hotmail.com', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000002', 0, 'Fora do perfil', ARRAY[]::text[], now() - interval '12 days', now() - interval '45 days')
;

UPDATE leads SET lost_reason = 'Sem resposta' WHERE name = 'Paulo Ramos';
UPDATE leads SET lost_reason = 'Escolheu concorrente' WHERE name = 'Simone Vieira';
UPDATE leads SET lost_reason = 'Fora do perfil' WHERE name = 'Alexandre Costa';
