-- Private, authenticated MBZUAI Hub counselling intake.
-- Run this migration in the Supabase SQL editor.

alter table public.counselling_requests
  add column if not exists submission_type text not null default 'query'
    check (submission_type in ('query','review')),
  add column if not exists full_name text,
  add column if not exists email text,
  add column if not exists target_intake text,
  add column if not exists achievements text,
  add column if not exists extracurriculars text,
  add column if not exists statement_of_purpose text,
  add column if not exists cv_path text,
  add column if not exists consent_reviewers boolean not null default false;

alter table public.counselling_requests
  drop constraint if exists counselling_review_consent_required;
alter table public.counselling_requests
  add constraint counselling_review_consent_required
  check (submission_type <> 'review' or (consent_reviewers = true and cv_path is not null and statement_of_purpose is not null));

create index if not exists counselling_requests_created_at_idx
  on public.counselling_requests (created_at desc);

-- Private CV bucket. Files are stored under a folder named with the owner's auth UUID.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'private-applications',
  'private-applications',
  false,
  10485760,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do update
set public = false,
    file_size_limit = 10485760,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Applicants upload their own private CV" on storage.objects;
create policy "Applicants upload their own private CV"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'private-applications'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Applicants read their own private CV" on storage.objects;
create policy "Applicants read their own private CV"
on storage.objects for select to authenticated
using (
  bucket_id = 'private-applications'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Applicants delete their own private CV" on storage.objects;
create policy "Applicants delete their own private CV"
on storage.objects for delete to authenticated
using (
  bucket_id = 'private-applications'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- The existing counselling_requests RLS policy restricts rows to applicant_id = auth.uid().
-- The service-role Edge Function is used only for email delivery and bypasses RLS server-side.
