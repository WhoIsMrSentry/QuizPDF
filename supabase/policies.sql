-- Supabase RLS policies for NeoTest
-- Run this in Supabase SQL Editor (backup or staging first)

-- 1) Enable RLS on tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classrooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_in_exam ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.optical_forms ENABLE ROW LEVEL SECURITY;

-- 2) users: kendi verisini görebilsin/güncelleyebilsin; admin tüm erişime sahip
DROP POLICY IF EXISTS users_select_own_or_admin ON public.users;
CREATE POLICY users_select_own_or_admin ON public.users
  FOR SELECT USING (id = auth.uid()::uuid OR current_setting('jwt.claims.role', true) = 'admin');

DROP POLICY IF EXISTS users_update_own ON public.users;
CREATE POLICY users_update_own ON public.users
  FOR UPDATE USING (id = auth.uid()::uuid OR current_setting('jwt.claims.role', true) = 'admin')
  WITH CHECK (id = auth.uid()::uuid OR current_setting('jwt.claims.role', true) = 'admin');

-- 3) classrooms: teacher veya admin erişimi
DROP POLICY IF EXISTS classrooms_teacher_manage ON public.classrooms;
CREATE POLICY classrooms_teacher_manage ON public.classrooms
  FOR ALL USING (teacher_id = auth.uid()::uuid OR current_setting('jwt.claims.role', true) = 'admin')
  WITH CHECK (teacher_id = auth.uid()::uuid OR current_setting('jwt.claims.role', true) = 'admin');

-- 4) students: classroom içindeki öğretmen veya admin
DROP POLICY IF EXISTS students_teacher_manage ON public.students;
CREATE POLICY students_teacher_manage ON public.students
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.classrooms c WHERE c.id = students.classroom_id AND (c.teacher_id = auth.uid()::uuid OR current_setting('jwt.claims.role', true) = 'admin')
    )
  );

-- 5) exams: öğretmen kendi sınavlarını yönetir; is_online true olanları herkes görebilir
DROP POLICY IF EXISTS exams_teacher_manage ON public.exams;
CREATE POLICY exams_teacher_manage ON public.exams
  FOR ALL USING (teacher_id = auth.uid()::uuid OR current_setting('jwt.claims.role', true) = 'admin')
  WITH CHECK (teacher_id = auth.uid()::uuid OR current_setting('jwt.claims.role', true) = 'admin');

DROP POLICY IF EXISTS exams_public_select ON public.exams;
CREATE POLICY exams_public_select ON public.exams
  FOR SELECT USING (is_online = true OR teacher_id = auth.uid()::uuid OR current_setting('jwt.claims.role', true) = 'admin');

-- 6) questions: başlangıç için admin-only (isteğe göre owner_id ekleyin)
DROP POLICY IF EXISTS questions_admin_only ON public.questions;
CREATE POLICY questions_admin_only ON public.questions
  FOR ALL USING (current_setting('jwt.claims.role', true) = 'admin');

-- 7) exam_sections & question_in_exam: sınavın öğretmeni erişsin
DROP POLICY IF EXISTS exam_sections_exam_teacher ON public.exam_sections;
CREATE POLICY exam_sections_exam_teacher ON public.exam_sections
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.exams e WHERE e.id = exam_sections.exam_id AND (e.teacher_id = auth.uid()::uuid OR current_setting('jwt.claims.role', true) = 'admin'))
  );

DROP POLICY IF EXISTS question_in_exam_exam_teacher ON public.question_in_exam;
CREATE POLICY question_in_exam_exam_teacher ON public.question_in_exam
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.exam_sections s JOIN public.exams e ON s.exam_id = e.id
      WHERE s.id = question_in_exam.exam_section_id AND (e.teacher_id = auth.uid()::uuid OR current_setting('jwt.claims.role', true) = 'admin')
    )
  );

-- 8) submissions: öğrenci kendi teslimatını ekleyip görebilsin; admin tümünü görsün
DROP POLICY IF EXISTS submissions_insert_own ON public.submissions;
CREATE POLICY submissions_insert_own ON public.submissions
  FOR INSERT WITH CHECK (student_id = auth.uid()::uuid);

DROP POLICY IF EXISTS submissions_select_own ON public.submissions;
CREATE POLICY submissions_select_own ON public.submissions
  FOR SELECT USING (student_id = auth.uid()::uuid OR current_setting('jwt.claims.role', true) = 'admin');

DROP POLICY IF EXISTS submissions_update_own ON public.submissions;
CREATE POLICY submissions_update_own ON public.submissions
  FOR UPDATE USING (student_id = auth.uid()::uuid OR current_setting('jwt.claims.role', true) = 'admin')
  WITH CHECK (student_id = auth.uid()::uuid OR current_setting('jwt.claims.role', true) = 'admin');

-- 9) optical_forms: sınavın öğretmeni veya admin
DROP POLICY IF EXISTS optical_forms_exam_teacher ON public.optical_forms;
CREATE POLICY optical_forms_exam_teacher ON public.optical_forms
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.exams e WHERE e.id = optical_forms.exam_id AND (e.teacher_id = auth.uid()::uuid OR current_setting('jwt.claims.role', true) = 'admin'))
  );

-- 10) Hassas sütunlar: password_hash için öneri
-- Eğer Supabase Auth kullanıyorsanız: kullanıcıları Auth'a taşıyıp sonra bu kolonu kaldırın
-- ALTER TABLE public.users DROP COLUMN IF EXISTS password_hash;

-- Test: çalıştırdıktan sonra test JWT ile kontrol edin (auth.uid() ve jwt.claims.role kullanımı)
