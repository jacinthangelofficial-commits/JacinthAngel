-- Run this in Supabase Dashboard > SQL Editor.
-- Public visitors may submit registrations. Public reads/updates/deletes are blocked.
create table if not exists public.student_registrations (
  id bigint generated always as identity primary key,
  full_name text not null check (char_length(full_name) between 1 and 100),
  email text not null check (char_length(email) <= 254),
  whatsapp text not null check (char_length(whatsapp) between 8 and 20),
  course text not null,
  occupation text,
  learning_goals text,
  created_at timestamptz not null default now()
);

alter table public.student_registrations enable row level security;

drop policy if exists "Anyone can submit a registration" on public.student_registrations;
create policy "Anyone can submit a registration"
on public.student_registrations
for insert
to anon, authenticated
with check (
  char_length(full_name) between 1 and 100
  and char_length(email) <= 254
  and char_length(whatsapp) between 8 and 20
);

-- No SELECT policy is created for anon/authenticated users.
-- View registrations only from the Supabase dashboard using an authorised admin account.
