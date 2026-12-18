-- ==============================================================================
-- ExamEase Supabase PostgreSQL Seed Script (Demonstration Academic Hierarchy)
-- All seeded content is clearly marked is_demo = TRUE.
-- ==============================================================================

INSERT INTO public.roles (name, description) VALUES
  ('student', 'Student learner account'),
  ('teacher', 'Educator and authorized content reviewer'),
  ('admin', 'Platform administrator')
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.education_levels (id, name, slug, description, sort_order, is_demo) VALUES
  ('11111111-1111-4111-8111-111111111101', 'Engineering & Undergraduate', 'engineering', 'B.E. / B.Tech semester-wise structured university exam workbooks.', 1, TRUE),
  ('11111111-1111-4111-8111-111111111102', 'School (Standards 8–12)', 'school', 'Secondary & Higher Secondary board examination answer formats.', 2, TRUE),
  ('11111111-1111-4111-8111-111111111103', 'Diploma Engineering', 'diploma', 'Polytechnic & technical diploma examination preparation.', 3, TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.universities (id, name, short_name, slug, country, state, description, website_url, is_demo, is_active) VALUES
  ('22222222-2222-4222-8222-222222222201', 'Mumbai University (Demo)', 'MU', 'mumbai-university', 'India', 'Maharashtra', 'Demonstration hierarchy modeled on undergraduate engineering and degree study streams under Mumbai University.', 'https://mu.ac.in', TRUE, TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.education_boards (id, name, short_name, slug, country, state, description, is_demo, is_active) VALUES
  ('33333333-3333-4333-8333-333333333301', 'Maharashtra State Board (Demo)', 'MSBSHSE', 'maharashtra-state-board', 'India', 'Maharashtra', 'Demonstration school workbook categories for Standards 8–10 (SSC) and 11–12 (HSC).', TRUE, TRUE),
  ('33333333-3333-4333-8333-333333333302', 'CBSE Board (Demo)', 'CBSE', 'cbse-board', 'India', 'National', 'Demonstration secondary and senior secondary NCERT-style structured answer workbooks.', TRUE, TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.announcements (title, message, audience, is_active) VALUES
  ('Welcome to ExamEase Demonstration Platform', 'All universities, boards, and model answers currently loaded are illustrative demonstration content.', 'all', TRUE);
