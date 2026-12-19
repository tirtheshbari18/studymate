-- ==============================================================================
-- Kasturi College of Engineering PostgreSQL Schema Migration 002: Row Level Security (RLS)
-- Strictly isolates Student, Faculty, Admin, and Public Visitor permissions.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin' AND is_active = TRUE
  );
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_faculty_or_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('faculty', 'admin') AND is_active = TRUE
  );
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Enable RLS across all tables
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semesters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diagrams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.galleries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admissions_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Public CMS & Academic Hierarchy
CREATE POLICY "Public read roles" ON public.roles FOR SELECT USING (TRUE);
CREATE POLICY "Admin read permissions" ON public.permissions FOR SELECT USING (public.is_admin());
CREATE POLICY "Public read website_settings" ON public.website_settings FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage website_settings" ON public.website_settings FOR ALL USING (public.is_admin());

CREATE POLICY "Public read active departments" ON public.departments FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin manage departments" ON public.departments FOR ALL USING (public.is_admin());

CREATE POLICY "Public read active courses" ON public.courses FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin manage courses" ON public.courses FOR ALL USING (public.is_admin());

CREATE POLICY "Public read branches" ON public.branches FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage branches" ON public.branches FOR ALL USING (public.is_admin());

CREATE POLICY "Public read academic_years" ON public.academic_years FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage academic_years" ON public.academic_years FOR ALL USING (public.is_admin());

CREATE POLICY "Public read semesters" ON public.semesters FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage semesters" ON public.semesters FOR ALL USING (public.is_admin());

CREATE POLICY "Public read published subjects" ON public.subjects FOR SELECT USING (deleted_at IS NULL AND (is_published = TRUE OR public.is_faculty_or_admin()));
CREATE POLICY "Admin manage subjects" ON public.subjects FOR ALL USING (public.is_admin());

CREATE POLICY "Public read units" ON public.units FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage units" ON public.units FOR ALL USING (public.is_admin());

CREATE POLICY "Public read published chapters" ON public.chapters FOR SELECT USING (deleted_at IS NULL AND (is_published = TRUE OR public.is_faculty_or_admin()));
CREATE POLICY "Admin manage chapters" ON public.chapters FOR ALL USING (public.is_admin());

CREATE POLICY "Public read topics" ON public.topics FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage topics" ON public.topics FOR ALL USING (public.is_admin());

-- Profiles, Faculty & Students (no public access to private student records)
CREATE POLICY "Users read own profile or admin" ON public.profiles FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users update own profile safely" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid()));
CREATE POLICY "Admin manage all profiles" ON public.profiles FOR ALL USING (public.is_admin());

CREATE POLICY "Public read authorized faculty directory" ON public.faculty
  FOR SELECT USING ((is_active = TRUE AND public_display_authorized = TRUE) OR auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Faculty update own record or admin" ON public.faculty FOR ALL USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Students read own record or admin" ON public.students FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Admin manage students" ON public.students FOR ALL USING (public.is_admin());

-- Questions, Answers, Diagrams, Study Materials, Assignments
CREATE POLICY "Read published or authorized questions" ON public.questions
  FOR SELECT USING (deleted_at IS NULL AND ((verification_status = 'PUBLISHED' AND is_archived = FALSE) OR author_id = auth.uid() OR public.is_faculty_or_admin()));
CREATE POLICY "Faculty create draft or submitted questions" ON public.questions
  FOR INSERT WITH CHECK (public.is_faculty_or_admin() AND (public.is_admin() OR (verification_status IN ('DRAFT', 'SUBMITTED') AND is_faculty_reviewed = FALSE)));
CREATE POLICY "Admin manage all questions" ON public.questions FOR ALL USING (public.is_admin());

CREATE POLICY "Read answers for accessible questions" ON public.answers
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.questions q WHERE q.id = answers.question_id AND q.deleted_at IS NULL
      AND ((q.verification_status = 'PUBLISHED' AND q.is_archived = FALSE) OR q.author_id = auth.uid() OR public.is_faculty_or_admin())
  ));
CREATE POLICY "Faculty and admin manage answers" ON public.answers FOR ALL USING (public.is_faculty_or_admin());

CREATE POLICY "Public read diagrams" ON public.diagrams FOR SELECT USING (TRUE);
CREATE POLICY "Faculty upload diagrams" ON public.diagrams FOR INSERT WITH CHECK (public.is_faculty_or_admin());
CREATE POLICY "Admin manage diagrams" ON public.diagrams FOR ALL USING (public.is_admin());

CREATE POLICY "Public read published materials" ON public.study_materials FOR SELECT USING (is_published = TRUE OR public.is_faculty_or_admin());
CREATE POLICY "Faculty manage authorized materials" ON public.study_materials FOR ALL USING (public.is_faculty_or_admin());

CREATE POLICY "Authenticated read published assignments" ON public.assignments FOR SELECT USING (auth.uid() IS NOT NULL AND (is_published = TRUE OR public.is_faculty_or_admin()));
CREATE POLICY "Faculty manage assignments" ON public.assignments FOR ALL USING (public.is_faculty_or_admin());

-- Notices, Events, Galleries, Enquiries, Contact & Feedback
CREATE POLICY "Public read active notices" ON public.notices FOR SELECT USING (is_active = TRUE OR public.is_faculty_or_admin());
CREATE POLICY "Authorized faculty or admin publish notices" ON public.notices
  FOR INSERT WITH CHECK (public.is_admin() OR EXISTS (SELECT 1 FROM public.faculty f WHERE f.user_id = auth.uid() AND f.can_publish_notices = TRUE));
CREATE POLICY "Admin manage notices" ON public.notices FOR ALL USING (public.is_admin());

CREATE POLICY "Public read active events" ON public.events FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin manage events" ON public.events FOR ALL USING (public.is_admin());

CREATE POLICY "Public read galleries" ON public.galleries FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage galleries" ON public.galleries FOR ALL USING (public.is_admin());

CREATE POLICY "Public submit admission enquiries" ON public.admissions_enquiries FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin manage admission enquiries" ON public.admissions_enquiries FOR ALL USING (public.is_admin());

CREATE POLICY "Public submit contact messages" ON public.contact_messages FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin manage contact messages" ON public.contact_messages FOR ALL USING (public.is_admin());

CREATE POLICY "Submit feedback" ON public.feedback FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Read own feedback or faculty/admin" ON public.feedback FOR SELECT USING (auth.uid() = user_id OR public.is_faculty_or_admin());
CREATE POLICY "Admin update feedback" ON public.feedback FOR UPDATE USING (public.is_admin());

-- Student Personal Data & Governance
CREATE POLICY "Own bookmarks" ON public.bookmarks FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own student_notes" ON public.student_notes FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own progress" ON public.progress FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own notifications" ON public.notifications FOR ALL USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Own downloads" ON public.downloads FOR ALL USING (auth.uid() = user_id OR public.is_admin()) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Read content approvals" ON public.content_approvals FOR SELECT USING (public.is_faculty_or_admin());
CREATE POLICY "Insert content approvals" ON public.content_approvals FOR INSERT WITH CHECK (public.is_faculty_or_admin());

CREATE POLICY "Admin read audit logs" ON public.audit_logs FOR SELECT USING (public.is_admin());
CREATE POLICY "Faculty/Admin insert audit logs" ON public.audit_logs FOR INSERT WITH CHECK (public.is_faculty_or_admin());
