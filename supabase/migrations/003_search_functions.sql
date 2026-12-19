-- ==============================================================================
-- Kasturi College of Engineering PostgreSQL Schema Migration 003: Search Functions & Triggers
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.update_question_tsv()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_tsv :=
    setweight(to_tsvector('english', COALESCE(NEW.title, '')), 'A') ||
    setweight(to_tsvector('english', COALESCE(NEW.question_text, '')), 'B') ||
    setweight(to_tsvector('english', COALESCE(NEW.question_number, '')), 'C');
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_questions_search_tsv ON public.questions;
CREATE TRIGGER trg_questions_search_tsv
  BEFORE INSERT OR UPDATE ON public.questions
  FOR EACH ROW EXECUTE FUNCTION public.update_question_tsv();

CREATE OR REPLACE FUNCTION public.search_questions(
  search_query TEXT,
  filter_marks INT DEFAULT NULL,
  filter_difficulty TEXT DEFAULT NULL,
  filter_reviewed BOOLEAN DEFAULT NULL,
  result_limit INT DEFAULT 25
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  slug TEXT,
  marks INT,
  difficulty TEXT,
  verification_status TEXT,
  is_faculty_reviewed BOOLEAN,
  rank REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    q.id,
    q.title,
    q.slug,
    q.marks,
    q.difficulty,
    q.verification_status,
    q.is_faculty_reviewed,
    GREATEST(
      ts_rank(q.search_tsv, plainto_tsquery('english', search_query)),
      similarity(q.title, search_query)
    )::REAL AS rank
  FROM public.questions q
  WHERE q.deleted_at IS NULL
    AND q.is_archived = FALSE
    AND q.verification_status = 'PUBLISHED'
    AND (
      search_query = ''
      OR q.search_tsv @@ plainto_tsquery('english', search_query)
      OR q.title ILIKE '%' || search_query || '%'
      OR q.question_text ILIKE '%' || search_query || '%'
    )
    AND (filter_marks IS NULL OR q.marks = filter_marks)
    AND (filter_difficulty IS NULL OR q.difficulty = filter_difficulty)
    AND (filter_reviewed IS NULL OR q.is_faculty_reviewed = filter_reviewed)
  ORDER BY rank DESC, q.is_important DESC, q.updated_at DESC
  LIMIT result_limit;
END;
$$ LANGUAGE plpgsql STABLE;
