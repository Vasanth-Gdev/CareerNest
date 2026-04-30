-- ============ DOMAINS ============
create table public.domains (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  icon text,
  featured boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.domains enable row level security;
create policy "Domains are public" on public.domains for select using (true);
create policy "Admins manage domains" on public.domains for all using (public.has_role(auth.uid(), 'admin'));
create trigger trg_domains_updated before update on public.domains for each row execute function public.update_updated_at_column();

-- ============ COURSE MATERIALS ============
create table public.course_materials (
  id uuid primary key default gen_random_uuid(),
  domain_slug text not null,
  title text not null,
  description text,
  level text not null default 'beginner', -- beginner | intermediate | advanced
  resource_type text not null default 'course', -- course | youtube | doc | certification | project | book
  url text not null,
  provider text,
  duration text,
  is_free boolean not null default true,
  tags text[] not null default '{}',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_materials_domain on public.course_materials(domain_slug);
create index idx_materials_level on public.course_materials(level);
alter table public.course_materials enable row level security;
create policy "Materials are public" on public.course_materials for select using (true);
create policy "Admins manage materials" on public.course_materials for all using (public.has_role(auth.uid(), 'admin'));
create trigger trg_materials_updated before update on public.course_materials for each row execute function public.update_updated_at_column();

-- ============ SAVED MATERIALS ============
create table public.saved_materials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  material_id uuid not null references public.course_materials(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, material_id)
);
alter table public.saved_materials enable row level security;
create policy "Users view own saved materials" on public.saved_materials for select using (auth.uid() = user_id);
create policy "Users insert own saved materials" on public.saved_materials for insert with check (auth.uid() = user_id);
create policy "Users delete own saved materials" on public.saved_materials for delete using (auth.uid() = user_id);

-- ============ COLLEGES — extra fields ============
alter table public.colleges
  add column if not exists district text,
  add column if not exists category text,
  add column if not exists rating numeric,
  add column if not exists hostel boolean default false,
  add column if not exists placement_support boolean default false,
  add column if not exists accreditation text,
  add column if not exists fees_range text,
  add column if not exists address text,
  add column if not exists contact_phone text,
  add column if not exists contact_email text,
  add column if not exists latitude numeric,
  add column if not exists longitude numeric,
  add column if not exists facilities text[] default '{}',
  add column if not exists eligibility text,
  add column if not exists admission_details text,
  add column if not exists image_url text;
create index if not exists idx_colleges_district on public.colleges(district);
create index if not exists idx_colleges_category on public.colleges(category);
create index if not exists idx_colleges_state on public.colleges(state);

-- ============ ROADMAPS — make publishable templates ============
-- Existing roadmaps table is per-user. Add a public template table.
create table public.roadmap_templates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  domain_slug text not null,
  title text not null,
  overview text,
  duration text,
  job_roles text[] not null default '{}',
  certifications text[] not null default '{}',
  tools text[] not null default '{}',
  projects text[] not null default '{}',
  interview_tips text[] not null default '{}',
  beginner jsonb not null default '[]'::jsonb,
  intermediate jsonb not null default '[]'::jsonb,
  advanced jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.roadmap_templates enable row level security;
create policy "Roadmap templates are public" on public.roadmap_templates for select using (true);
create policy "Admins manage roadmap templates" on public.roadmap_templates for all using (public.has_role(auth.uid(), 'admin'));
create trigger trg_roadmap_templates_updated before update on public.roadmap_templates for each row execute function public.update_updated_at_column();

-- ============ DEMO ADMIN USER (admin/admin123) ============
-- Sign up admin@careeradvisor.app with password Admin@123 via auth.
-- Create user via Supabase admin function.
do $$
declare
  v_uid uuid;
begin
  select id into v_uid from auth.users where email = 'admin@careeradvisor.app';
  if v_uid is null then
    v_uid := extensions.uuid_generate_v4();
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'admin@careeradvisor.app',
      crypt('Admin@123!secure', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Administrator"}'::jsonb,
      now(), now(), '', '', '', ''
    );
    insert into auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
    values (extensions.uuid_generate_v4(), v_uid,
            jsonb_build_object('sub', v_uid::text, 'email', 'admin@careeradvisor.app'),
            'email', v_uid::text, now(), now(), now());
  end if;
  insert into public.user_roles (user_id, role) values (v_uid, 'admin') on conflict do nothing;
end $$;