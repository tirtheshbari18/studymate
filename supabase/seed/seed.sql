-- ==============================================================================
-- Kasturi College of Engineering Supabase PostgreSQL Seed Script (Demonstration Data)
-- All seeded content is clearly labeled as DEMO / Editable Placeholder.
-- ==============================================================================

INSERT INTO public.roles (name, description) VALUES
  ('student', 'Student portal account'),
  ('faculty', 'Faculty member & content contributor'),
  ('admin', 'College website & academic administrator')
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.permissions (code, role, description) VALUES
  ('manage_website_settings', 'admin', 'Edit college website copy, contact placeholders, and policies'),
  ('manage_academic_hierarchy', 'admin', 'Create and manage departments, courses, semesters, and subjects'),
  ('publish_notices', 'faculty', 'Publish department or academic notices when authorized'),
  ('upload_study_materials', 'faculty', 'Upload notes and PDFs for assigned subjects'),
  ('access_student_portal', 'student', 'View study dashboard, bookmarks, notes, and downloads')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.website_settings (id, college_name, short_code, tagline, affiliation_status, accreditation_status)
VALUES (
  'default',
  'Kasturi College of Engineering',
  'KCE',
  'Empowering Future Engineers Through Structured Academic Excellence',
  'Editable Placeholder — Official university affiliation pending confirmation',
  'Editable Placeholder — Official accreditation status not yet entered'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.departments (id, name, short_name, slug, description, overview, vision, mission, is_demo, is_active) VALUES
  ('11111111-1111-4111-8111-111111111001', 'Computer Engineering (Demo Example)', 'COMP', 'computer-engineering', 'Configurable department module covering algorithms, databases, and systems engineering.', 'Illustrative demonstration profile for Computer Engineering.', 'Editable Department Vision Placeholder', 'Editable Department Mission Placeholder', TRUE, TRUE),
  ('11111111-1111-4111-8111-111111111002', 'Mechanical Engineering (Demo Example)', 'MECH', 'mechanical-engineering', 'Configurable department module covering statics, design, and thermal engineering.', 'Illustrative demonstration profile for Mechanical Engineering.', 'Editable Department Vision Placeholder', 'Editable Department Mission Placeholder', TRUE, TRUE),
  ('11111111-1111-4111-8111-111111111003', 'Civil Engineering (Demo Example)', 'CIVIL', 'civil-engineering', 'Configurable department module covering structural analysis and geotechnical engineering.', 'Illustrative demonstration profile for Civil Engineering.', 'Editable Department Vision Placeholder', 'Editable Department Mission Placeholder', TRUE, TRUE),
  ('11111111-1111-4111-8111-111111111004', 'Electronics Engineering (Demo Example)', 'ETRX', 'electronics-engineering', 'Configurable department module covering embedded systems and semiconductor electronics.', 'Illustrative demonstration profile for Electronics Engineering.', 'Editable Department Vision Placeholder', 'Editable Department Mission Placeholder', TRUE, TRUE),
  ('11111111-1111-4111-8111-111111111005', 'Electrical Engineering (Demo Example)', 'ELEC', 'electrical-engineering', 'Configurable department module covering electrical machines, circuits, and power systems.', 'Illustrative demonstration profile for Electrical Engineering.', 'Editable Department Vision Placeholder', 'Editable Department Mission Placeholder', TRUE, TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.notices (title, content, category, audience, is_important, is_demo, is_active) VALUES
  ('Welcome to Kasturi College of Engineering Demo Portal', 'All sample departments, courses, faculty placeholders, and study materials are demonstration data editable via the Administration Dashboard.', 'general', 'all', TRUE, TRUE, TRUE)
ON CONFLICT DO NOTHING;
