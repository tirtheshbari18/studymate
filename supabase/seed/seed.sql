-- ==============================================================================
-- Terna Engineering College, Nerul, Navi Mumbai — Supabase Seed Script
-- Verified institution baseline paired with clearly labeled Demo/Placeholder items.
-- ==============================================================================

INSERT INTO public.roles (name, description) VALUES
  ('student', 'Student portal account'),
  ('faculty', 'Faculty member & content contributor'),
  ('admin', 'College website & academic administrator')
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.permissions (code, role, description) VALUES
  ('manage_website_settings', 'admin', 'Edit college website copy, contact details, and policies'),
  ('manage_academic_hierarchy', 'admin', 'Create and manage departments, courses, semesters, and subjects'),
  ('publish_notices', 'faculty', 'Publish department or academic notices when authorized'),
  ('upload_study_materials', 'faculty', 'Upload notes and PDFs for assigned subjects'),
  ('access_student_portal', 'student', 'View study dashboard, bookmarks, notes, and downloads')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.website_settings (id, college_name, short_code, tagline, affiliation_status, accreditation_status)
VALUES (
  'default',
  'Terna Engineering College',
  'TEC',
  'Autonomous Institution • Affiliated to University of Mumbai • Established 1991 • Nerul, Navi Mumbai',
  'Affiliated to University of Mumbai • Approved by AICTE & DTE Maharashtra (Code: 03190)',
  'NAAC Accredited (B++) • NBA Accredited (Eligible Programs)'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.departments (id, name, short_name, slug, description, overview, vision, mission, is_demo, is_active) VALUES
  ('11111111-1111-4111-8111-111111111001', 'Computer Engineering', 'COMP', 'computer-engineering', 'Undergraduate & postgraduate computing curriculum, algorithms, software engineering, and systems labs.', 'Department of Computer Engineering at Terna Engineering College, Nerul, Navi Mumbai.', 'Editable Department Vision Placeholder', 'Editable Department Mission Placeholder', TRUE, TRUE),
  ('11111111-1111-4111-8111-111111111002', 'Information Technology', 'IT', 'information-technology', 'Software architecture, enterprise computing, web technologies, cloud infrastructure, and cybersecurity.', 'Department of Information Technology at Terna Engineering College, Nerul.', 'Editable Department Vision Placeholder', 'Editable Department Mission Placeholder', TRUE, TRUE),
  ('11111111-1111-4111-8111-111111111003', 'Artificial Intelligence & Data Science', 'AI&DS', 'ai-data-science', 'Machine learning foundations, statistical modeling, neural networks, and data engineering.', 'Department of AI & Data Science at Terna Engineering College, Nerul.', 'Editable Department Vision Placeholder', 'Editable Department Mission Placeholder', TRUE, TRUE),
  ('11111111-1111-4111-8111-111111111004', 'Electronics & Telecommunication Engineering', 'EXTC', 'electronics-telecommunication', 'Communication engineering, embedded controllers, RF/microwave systems, and e-Yantra robotics initiatives.', 'Department of EXTC Engineering at Terna Engineering College, Nerul.', 'Editable Department Vision Placeholder', 'Editable Department Mission Placeholder', TRUE, TRUE),
  ('11111111-1111-4111-8111-111111111005', 'Mechanical Engineering', 'MECH', 'mechanical-engineering', 'Engineering mechanics, thermal systems, strength of materials, and CAD/CAM laboratories.', 'Department of Mechanical Engineering at Terna Engineering College, Nerul.', 'Editable Department Vision Placeholder', 'Editable Department Mission Placeholder', TRUE, TRUE),
  ('11111111-1111-4111-8111-111111111006', 'Civil Engineering', 'CIVIL', 'civil-engineering', 'Structural analysis, geotechnical testing, environmental engineering, and surveying.', 'Department of Civil Engineering at Terna Engineering College, Nerul.', 'Editable Department Vision Placeholder', 'Editable Department Mission Placeholder', TRUE, TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.notices (title, content, category, audience, is_important, is_demo, is_active) VALUES
  ('Terna Engineering College Academic Portal — Configurable Notice Template', 'Verified institution metadata is paired with editable academic circulars, faculty placeholders, and study workbooks manageable via Administration.', 'general', 'all', TRUE, TRUE, TRUE)
ON CONFLICT DO NOTHING;
