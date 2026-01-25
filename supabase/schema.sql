-- Supabase schema for NeoTest core tables
-- Run this in Supabase SQL editor to create tables

create table if not exists users (
  id uuid default gen_random_uuid() primary key,
  email text unique,
  password_hash text,
  name text,
  role text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists classrooms (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  grade text,
  access_code text unique,
  teacher_id uuid references users(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists students (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  student_no text,
  classroom_id uuid references classrooms(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists exams (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  teacher_id uuid references users(id) on delete set null,
  settings jsonb,
  optical_form_config jsonb,
  is_online boolean default false,
  start_time timestamptz,
  end_time timestamptz,
  duration_minutes int,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists questions (
  id uuid default gen_random_uuid() primary key,
  content jsonb,
  image_url text,
  type text,
  correct_answer text,
  explanation text,
  is_draft boolean default false,
  tags text[],
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists exam_sections (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  "order" int,
  exam_id uuid references exams(id) on delete cascade
);

create table if not exists question_in_exam (
  id uuid default gen_random_uuid() primary key,
  exam_section_id uuid references exam_sections(id) on delete cascade,
  question_id uuid references questions(id) on delete cascade,
  "order" int,
  points float default 1.0,
  layout jsonb
);

create table if not exists submissions (
  id uuid default gen_random_uuid() primary key,
  student_id uuid references students(id) on delete set null,
  exam_id uuid references exams(id) on delete cascade,
  answers jsonb,
  score float,
  start_time timestamptz default now(),
  end_time timestamptz,
  created_at timestamptz default now()
);

create table if not exists optical_forms (
  id uuid default gen_random_uuid() primary key,
  name text,
  exam_id uuid references exams(id) on delete cascade,
  questions_count int,
  options_count int,
  config jsonb,
  created_at timestamptz default now()
);

-- indexes
create index if not exists idx_questions_tags on questions using gin (tags);
