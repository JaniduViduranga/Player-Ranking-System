-- =====================================================================
-- DEV-ONLY SEED DATA FOR SABRA CARROM PORTAL (schema_v3.sql)
-- WARNING: NEVER RUN THIS SCRIPT IN PRODUCTION!
--
-- IMPORTANT NOTE ON auth.users:
-- Inserting directly into auth.users via SQL is unreliable on hosted
-- Supabase projects because GoTrue manages internal auth columns and
-- auth.identities rows that vary across versions.
--
-- BEFORE RUNNING THIS SEED SCRIPT:
-- 1) Run docs/schema_v3.sql in your dev Supabase SQL Editor.
-- 2) In Supabase Dashboard -> Authentication -> Users -> Add user,
--    create these 10 test users (tick "Auto Confirm User"):
--      Boys (6):
--        boy1@test.sabra.lk
--        boy2@test.sabra.lk
--        boy3@test.sabra.lk
--        boy4@test.sabra.lk
--        boy5@test.sabra.lk
--        boy6@test.sabra.lk
--      Girls (4):
--        girl1@test.sabra.lk
--        girl2@test.sabra.lk
--        girl3@test.sabra.lk
--        girl4@test.sabra.lk
-- 3) Run this script in the Supabase SQL Editor.
-- =====================================================================

do $$
declare
  u_b1 uuid; u_b2 uuid; u_b3 uuid; u_b4 uuid; u_b5 uuid; u_b6 uuid;
  u_g1 uuid; u_g2 uuid; u_g3 uuid; u_g4 uuid;
  p_b1 uuid; p_b2 uuid; p_b3 uuid; p_b4 uuid; p_b5 uuid; p_b6 uuid;
  p_g1 uuid; p_g2 uuid; p_g3 uuid; p_g4 uuid;
begin
  -- Look up auth.users IDs created via Supabase Dashboard
  select id into u_b1 from auth.users where email = 'boy1@test.sabra.lk';
  select id into u_b2 from auth.users where email = 'boy2@test.sabra.lk';
  select id into u_b3 from auth.users where email = 'boy3@test.sabra.lk';
  select id into u_b4 from auth.users where email = 'boy4@test.sabra.lk';
  select id into u_b5 from auth.users where email = 'boy5@test.sabra.lk';
  select id into u_b6 from auth.users where email = 'boy6@test.sabra.lk';
  select id into u_g1 from auth.users where email = 'girl1@test.sabra.lk';
  select id into u_g2 from auth.users where email = 'girl2@test.sabra.lk';
  select id into u_g3 from auth.users where email = 'girl3@test.sabra.lk';
  select id into u_g4 from auth.users where email = 'girl4@test.sabra.lk';

  if u_b1 is null or u_b2 is null or u_b3 is null or u_b4 is null
     or u_b5 is null or u_b6 is null or u_g1 is null or u_g2 is null
     or u_g3 is null or u_g4 is null then
    raise exception 'Missing test auth.users. Create all 10 test users in Supabase Dashboard -> Authentication -> Users first.';
  end if;

  -- Insert profiles (6 boys, 4 girls; boy1 marked as admin for dev testing)
  insert into public.profiles (id, student_id, full_name, gender, batch, role)
  values
    (u_b1, '21APC5001', 'Kavindu Perera',      'boy',  '2021/2022', 'admin'),
    (u_b2, '21APC5002', 'Dinuka Jayasinghe',   'boy',  '2021/2022', 'user'),
    (u_b3, '21APC5003', 'Malith Fernando',     'boy',  '2021/2022', 'user'),
    (u_b4, '22APC5004', 'Tharindu Senanayake', 'boy',  '2022/2023', 'user'),
    (u_b5, '22APC5005', 'Chamod Wijesinha',    'boy',  '2022/2023', 'user'),
    (u_b6, '22APC5006', 'Pasindu Dissanayake', 'boy',  '2022/2023', 'user'),
    (u_g1, '21APC5101', 'Nethmi Rajapaksha',   'girl', '2021/2022', 'user'),
    (u_g2, '21APC5102', 'Sanduni Bandara',     'girl', '2021/2022', 'user'),
    (u_g3, '22APC5103', 'Hiruni Wickramasinghe','girl','2022/2023', 'user'),
    (u_g4, '22APC5104', 'Dilini Rathnayake',   'girl', '2022/2023', 'user')
  on conflict (id) do nothing;

  -- Insert active players
  insert into public.players (profile_id, is_active)
  values
    (u_b1, true), (u_b2, true), (u_b3, true),
    (u_b4, true), (u_b5, true), (u_b6, true),
    (u_g1, true), (u_g2, true), (u_g3, true), (u_g4, true)
  on conflict (profile_id) do nothing;

  select id into p_b1 from public.players where profile_id = u_b1;
  select id into p_b2 from public.players where profile_id = u_b2;
  select id into p_b3 from public.players where profile_id = u_b3;
  select id into p_b4 from public.players where profile_id = u_b4;
  select id into p_b5 from public.players where profile_id = u_b5;
  select id into p_b6 from public.players where profile_id = u_b6;
  select id into p_g1 from public.players where profile_id = u_g1;
  select id into p_g2 from public.players where profile_id = u_g2;
  select id into p_g3 from public.players where profile_id = u_g3;
  select id into p_g4 from public.players where profile_id = u_g4;

  -- Insert 12 dev ranking matches (current season, mixed wins/draws/losses)
  insert into public.ranking_matches
    (gender, match_date, player1_id, player2_id, player1_score, player2_score, created_by)
  values
    ('boy',  current_date - 21, p_b1, p_b2, 25, 18, u_b1),
    ('boy',  current_date - 21, p_b3, p_b4, 25, 14, u_b1),
    ('boy',  current_date - 14, p_b5, p_b6, 21, 21, u_b1),
    ('boy',  current_date - 14, p_b1, p_b3, 25, 20, u_b1),
    ('boy',  current_date - 10, p_b2, p_b4, 25, 16, u_b1),
    ('boy',  current_date - 7,  p_b1, p_b5, 25, 12, u_b1),
    ('boy',  current_date - 7,  p_b2, p_b6, 24, 19, u_b1),
    ('boy',  current_date - 3,  p_b3, p_b5, 22, 25, u_b1),
    ('girl', current_date - 18, p_g1, p_g2, 25, 17, u_b1),
    ('girl', current_date - 12, p_g3, p_g4, 20, 20, u_b1),
    ('girl', current_date - 6,  p_g1, p_g3, 25, 15, u_b1),
    ('girl', current_date - 2,  p_g2, p_g4, 25, 19, u_b1);
end;
$$;
