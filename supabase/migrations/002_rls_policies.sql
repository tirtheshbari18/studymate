-- ==============================================================================
-- ExamEase PostgreSQL Schema Migration 002: Row Level Security (RLS) Policies
-- Enforces strict separation between Students, Teachers, and Admins.
-- ==============================================================================

-- Helper functions to check authenticated user's role
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin' AND is_active = TRUE
  );
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_teacher_or_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('teacher', 'admin') AND is_active = TRUE
  );
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Enable RLS across all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education_boards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.standards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semesters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.answer_keywords ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diagrams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.personal_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: users read/update own profile (excluding role escalation); admins manage all
CREATE POLICY "Users read own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Users update own profile safely" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
  );

CREATE POLICY "Admins manage all profiles" ON public.profiles
  FOR ALL USING (public.is_admin());

-- Public Academic Hierarchy: public read for active items, admin write
CREATE POLICY "Public read universities" ON public.universities FOR SELECT USING (deleted_at IS NULL AND (is_active = TRUE OR public.is_admin()));
CREATE POLICY "Admin manage universities" ON public.universities FOR ALL USING (public.is_admin());

CREATE POLICY "Public read boards" ON public.education_boards FOR SELECT USING (deleted_at IS NULL AND (is_active = TRUE OR public.is_admin()));
CREATE POLICY "Admin manage boards" ON public.education_boards FOR ALL USING (public.is_admin());

CREATE POLICY "Public read levels" ON public.education_levels FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage levels" ON public.education_levels FOR ALL USING (public.is_admin());

CREATE POLICY "Public read standards" ON public.standards FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage standards" ON public.standards FOR ALL USING (public.is_admin());

CREATE POLICY "Public read courses" ON public.courses FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin manage courses" ON public.courses FOR ALL USING (public.is_admin());

CREATE POLICY "Public read branches" ON public.branches FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage branches" ON public.branches FOR ALL USING (public.is_admin());

CREATE POLICY "Public read academic_years" ON public.academic_years FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage academic_years" ON public.academic_years FOR ALL USING (public.is_admin());

CREATE POLICY "Public read semesters" ON public.semesters FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage semesters" ON public.semesters FOR ALL USING (public.is_admin());

CREATE POLICY "Public read published subjects" ON public.subjects FOR SELECT USING (deleted_at IS NULL AND (is_published = TRUE OR public.is_teacher_or_admin()));
CREATE POLICY "Admin manage subjects" ON public.subjects FOR ALL USING (public.is_admin());

CREATE POLICY "Public read units" ON public.units FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage units" ON public.units FOR ALL USING (public.is_admin());

CREATE POLICY "Public read published chapters" ON public.chapters FOR SELECT USING (deleted_at IS NULL AND (is_published = TRUE OR public.is_teacher_or_admin()));
CREATE POLICY "Admin manage chapters" ON public.chapters FOR ALL USING (public.is_admin());

CREATE POLICY "Public read topics" ON public.topics FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage topics" ON public.topics FOR ALL USING (public.is_admin());

-- Questions & Answers: published visible publicly; drafts/submitted visible to authors, teachers, admins
CREATE POLICY "Read published or authorized questions" ON public.questions
  FOR SELECT USING (
    deleted_at IS NULL AND (
      (verification_status = 'PUBLISHED' AND is_archived = FALSE)
      OR author_id = auth.uid()
      OR public.is_teacher_or_admin()
    )
  );

CREATE POLICY "Teachers create draft or submitted questions" ON public.questions
  FOR INSERT WITH CHECK (
    public.is_teacher_or_admin()
    AND (
      public.is_admin()
      OR (verification_status IN ('DRAFT', 'SUBMITTED') AND is_teacher_verified = FALSE)
    )
  );

CREATE POLICY "Admins manage all questions" ON public.questions
  FOR ALL USING (public.is_admin());

CREATE POLICY "Read answers for accessible questions" ON public.answers
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.questions q
      WHERE q.id = answers.question_id AND q.deleted_at IS NULL
        AND ((q.verification_status = 'PUBLISHED' AND q.is_archived = FALSE) OR q.author_id = auth.uid() OR public.is_teacher_or_admin())
    )
  );

CREATE POLICY "Teachers and admins write answers" ON public.answers
  FOR ALL USING (public.is_teacher_or_admin());

CREATE POLICY "Public read diagrams" ON public.diagrams FOR SELECT USING (TRUE);
CREATE POLICY "Teachers upload diagrams" ON public.diagrams FOR INSERT WITH CHECK (public.is_teacher_or_admin());
CREATE POLICY "Admins manage diagrams" ON public.diagrams FOR ALL USING (public.is_admin());

CREATE POLICY "Public read resources" ON public.resources FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage resources" ON public.resources FOR ALL USING (public.is_admin());

-- Student private data: strict ownership
CREATE POLICY "Own bookmarks" ON public.bookmarks FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own collections" ON public.collections FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own collection_questions" ON public.collection_questions
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.collections c WHERE c.id = collection_id AND c.user_id = auth.uid())
  );
CREATE POLICY "Own student_progress" ON public.student_progress FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own study_history" ON public.study_history FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own personal_notes" ON public.personal_notes FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Teacher portal
CREATE POLICY "Read teacher profiles" ON public.teacher_profiles FOR SELECT USING (public_display_authorized = TRUE OR auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Manage own teacher profile or admin" ON public.teacher_profiles FOR ALL USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Teachers read own submissions or reviewers" ON public.teacher_submissions
  FOR SELECT USING (auth.uid() = teacher_id OR public.is_teacher_or_admin());
CREATE POLICY "Teachers insert own submissions" ON public.teacher_submissions
  FOR INSERT WITH CHECK (auth.uid() = teacher_id AND public.is_teacher_or_admin());
CREATE POLICY "Admins manage submissions" ON public.teacher_submissions FOR ALL USING (public.is_admin());

CREATE POLICY "Public read approval reviews" ON public.verification_reviews
  FOR SELECT USING (decision IN ('APPROVED', 'PUBLISHED') OR public.is_teacher_or_admin());
CREATE POLICY "Authorized reviewers create reviews" ON public.verification_reviews
  FOR INSERT WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.teacher_profiles tp WHERE tp.user_id = auth.uid() AND tp.can_approve = TRUE
    )
  );

-- Content Reports & Announcements & Notifications & Audit Logs
CREATE POLICY "Authenticated or guest report creation" ON public.content_reports
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Reporters read own and admins read all reports" ON public.content_reports
  FOR SELECT USING (auth.uid() = reporter_id OR public.is_admin());
CREATE POLICY "Admins update reports" ON public.content_reports FOR UPDATE USING (public.is_admin());

CREATE POLICY "Public read active announcements" ON public.announcements FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin manage announcements" ON public.announcements FOR ALL USING (public.is_admin());

CREATE POLICY "Own notifications" ON public.notifications FOR ALL USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Admin read audit logs" ON public.audit_logs FOR SELECT USING (public.is_admin());
CREATE POLICY "Server insert audit logs" ON public.audit_logs FOR INSERT WITH CHECK (public.is_teacher_or_admin());
