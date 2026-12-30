-- MBZUAI HUB database foundation
-- Run in a Supabase SQL editor after creating a project.
-- Do not insert fabricated student, mentor, faculty or admissions-policy records.

create extension if not exists pgcrypto;

create type public.app_role as enum ('applicant', 'mentor', 'admin');
create type public.content_status as enum ('draft', 'review', 'published');
create type public.source_kind as enum ('official', 'verified_experience', 'community_insight', 'needs_confirmation');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  intended_degree text check (intended_degree in ('BSc','MSc','PhD')),
  country text,
  role public.app_role not null default 'applicant',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.faq_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.faq_categories(id),
  question text not null,
  answer text not null,
  source_kind public.source_kind not null default 'needs_confirmation',
  source_url text,
  last_verified_at date,
  status public.content_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.faq_feedback (
  id uuid primary key default gen_random_uuid(),
  faq_id uuid not null references public.faqs(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  helpful boolean not null,
  created_at timestamptz not null default now()
);

create table public.mentor_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete cascade,
  public_name text not null,
  programme text check (programme in ('BSc','MSc','PhD','Alumni')),
  biography text,
  research_interests text[] not null default '{}',
  mentorship_topics text[] not null default '{}',
  languages text[] not null default '{}',
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected')),
  is_accepting_requests boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.mentor_requests (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references auth.users(id) on delete cascade,
  mentor_id uuid not null references public.mentor_profiles(id) on delete cascade,
  topic text not null,
  message text,
  requested_slot timestamptz,
  status text not null default 'pending' check (status in ('pending','accepted','declined','cancelled','completed')),
  created_at timestamptz not null default now()
);

create table public.counselling_requests (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references auth.users(id) on delete cascade,
  degree text check (degree in ('BSc','MSc','PhD')),
  category text not null,
  message text not null,
  status text not null default 'new' check (status in ('new','in_review','responded','closed')),
  created_at timestamptz not null default now()
);

create table public.scholarship_resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  degree_levels text[] not null default '{}',
  summary text not null,
  source_url text,
  last_verified_at date,
  status public.content_status not null default 'draft',
  created_at timestamptz not null default now()
);

create table public.faculty_records (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  title text,
  department text,
  research_interests text[] not null default '{}',
  official_profile_url text not null,
  last_verified_at date,
  status public.content_status not null default 'draft',
  created_at timestamptz not null default now()
);

create table public.research_labs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  research_areas text[] not null default '{}',
  official_url text,
  last_verified_at date,
  status public.content_status not null default 'draft'
);

create table public.screening_questions (
  id uuid primary key default gen_random_uuid(),
  topic text not null,
  prompt text not null,
  options jsonb not null,
  correct_option integer not null,
  explanation text not null,
  difficulty text not null default 'foundation',
  status public.content_status not null default 'draft',
  created_at timestamptz not null default now()
);

create table public.screening_attempts (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references auth.users(id) on delete cascade,
  score integer not null,
  total integer not null,
  answers jsonb not null default '{}',
  completed_at timestamptz not null default now()
);

create table public.saved_resources (
  user_id uuid not null references auth.users(id) on delete cascade,
  resource_type text not null,
  resource_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (user_id, resource_type, resource_id)
);

-- Enable RLS on every user/content table.
alter table public.profiles enable row level security;
alter table public.faq_categories enable row level security;
alter table public.faqs enable row level security;
alter table public.faq_feedback enable row level security;
alter table public.mentor_profiles enable row level security;
alter table public.mentor_requests enable row level security;
alter table public.counselling_requests enable row level security;
alter table public.scholarship_resources enable row level security;
alter table public.faculty_records enable row level security;
alter table public.research_labs enable row level security;
alter table public.screening_questions enable row level security;
alter table public.screening_attempts enable row level security;
alter table public.saved_resources enable row level security;

-- Users can read/update their own profile. Role changes must be server/admin controlled.
create policy "profile read own" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "profile update own" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Publicly visible content is published content only.
create policy "published FAQs readable" on public.faqs for select using (status = 'published');
create policy "FAQ categories readable" on public.faq_categories for select using (true);
create policy "published scholarships readable" on public.scholarship_resources for select using (status = 'published');
create policy "published faculty readable" on public.faculty_records for select using (status = 'published');
create policy "published labs readable" on public.research_labs for select using (status = 'published');
create policy "published screening questions readable" on public.screening_questions for select using (status = 'published');
create policy "verified mentors readable" on public.mentor_profiles for select using (verification_status = 'verified' and is_accepting_requests = true);

-- Applicants can submit and read their own feedback/requests/attempts/saved resources.
create policy "feedback insert" on public.faq_feedback for insert to authenticated with check (auth.uid() = user_id);
create policy "feedback read own" on public.faq_feedback for select to authenticated using (auth.uid() = user_id);
create policy "mentor request own" on public.mentor_requests for all to authenticated using (auth.uid() = applicant_id) with check (auth.uid() = applicant_id);
create policy "counselling request own" on public.counselling_requests for all to authenticated using (auth.uid() = applicant_id) with check (auth.uid() = applicant_id);
create policy "screening attempts own" on public.screening_attempts for all to authenticated using (auth.uid() = applicant_id) with check (auth.uid() = applicant_id);
create policy "saved resources own" on public.saved_resources for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- IMPORTANT:
-- Add tightly scoped admin/mentor policies only after implementing a trusted role
-- assignment mechanism (e.g. server-side claims). Never trust a role supplied by
-- the browser. Review RLS policies with test accounts before production launch.
