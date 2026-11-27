-- Veya schema for YOUR own Supabase project (do not reuse unrelated projects).
-- Apply in SQL Editor after creating a new free Supabase project named e.g. "veya-health".

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role text not null check (role in ('patient', 'family', 'doctor')),
  language text not null default 'en' check (language in ('en', 'ta', 'hi')),
  created_at timestamptz not null default now()
);

create table if not exists public.consultations (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles (id) on delete cascade,
  language text not null default 'en',
  consent_given boolean not null default false,
  doctor_consent_confirmed boolean not null default false,
  mode text not null default 'demo' check (mode in ('live', 'demo')),
  status text not null default 'ready',
  transcript jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.care_plans (
  id uuid primary key default gen_random_uuid(),
  consultation_id uuid not null references public.consultations (id) on delete cascade,
  status text not null default 'awaiting_approval'
    check (status in ('draft', 'awaiting_approval', 'approved', 'rejected')),
  doctor_notes text not null default '',
  medicines jsonb not null default '[]'::jsonb,
  tests jsonb not null default '[]'::jsonb,
  lifestyle jsonb not null default '[]'::jsonb,
  follow_up text,
  doctor_feedback text,
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.family_access (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles (id) on delete cascade,
  caregiver_name text not null,
  relation text not null,
  can_view_plan boolean not null default true,
  can_manage_reminders boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.consultations enable row level security;
alter table public.care_plans enable row level security;
alter table public.family_access enable row level security;

create policy "profiles_select_own"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_update_own"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "profiles_insert_own"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "consultations_patient_all"
  on public.consultations for all to authenticated
  using ((select auth.uid()) = patient_id)
  with check ((select auth.uid()) = patient_id);

create policy "consultations_doctor_select"
  on public.consultations for select to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'doctor'
    )
  );

create policy "care_plans_via_consultation"
  on public.care_plans for select to authenticated
  using (
    exists (
      select 1 from public.consultations c
      where c.id = care_plans.consultation_id
        and (
          c.patient_id = (select auth.uid())
          or exists (
            select 1 from public.profiles p
            where p.id = (select auth.uid()) and p.role = 'doctor'
          )
        )
    )
  );

create policy "care_plans_doctor_update"
  on public.care_plans for update to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'doctor'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'doctor'
    )
  );

create policy "care_plans_patient_insert"
  on public.care_plans for insert to authenticated
  with check (
    exists (
      select 1 from public.consultations c
      where c.id = consultation_id and c.patient_id = (select auth.uid())
    )
  );

create policy "family_access_patient_all"
  on public.family_access for all to authenticated
  using ((select auth.uid()) = patient_id)
  with check ((select auth.uid()) = patient_id);

grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.consultations to authenticated;
grant select, insert, update, delete on public.care_plans to authenticated;
grant select, insert, update, delete on public.family_access to authenticated;
