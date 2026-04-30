-- ============ ENUMS ============
create type public.app_role as enum ('admin', 'counselor', 'student');

-- ============ UPDATED_AT FN ============
create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============ PROFILES ============
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text,
  email text,
  education_level text,
  field_of_study text,
  location text,
  bio text,
  interests text[] default '{}',
  skills text[] default '{}',
  preferred_industries text[] default '{}',
  budget_range text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles viewable by owner"
  on public.profiles for select
  using (auth.uid() = user_id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = user_id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = user_id);

create trigger update_profiles_updated_at
  before update on public.profiles
  for each row execute function public.update_updated_at_column();

-- ============ USER ROLES ============
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

create policy "Users can view own roles"
  on public.user_roles for select
  using (auth.uid() = user_id);

create policy "Admins can view all roles"
  on public.user_roles for select
  using (public.has_role(auth.uid(), 'admin'));

create policy "Admins can manage roles"
  on public.user_roles for all
  using (public.has_role(auth.uid(), 'admin'));

-- ============ AUTO-CREATE PROFILE + ROLE ON SIGNUP ============
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  );

  insert into public.user_roles (user_id, role)
  values (new.id, 'student');

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ CAREERS (public catalog) ============
create table public.careers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null,
  domain text not null,
  salary_range text,
  demand_outlook text,
  required_skills text[] default '{}',
  certifications text[] default '{}',
  related_roles text[] default '{}',
  study_path text,
  created_at timestamptz not null default now()
);

alter table public.careers enable row level security;

create policy "Careers are public"
  on public.careers for select
  using (true);

create policy "Admins manage careers"
  on public.careers for all
  using (public.has_role(auth.uid(), 'admin'));

-- ============ QUIZ ATTEMPTS ============
create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  answers jsonb not null default '{}'::jsonb,
  domain_scores jsonb default '{}'::jsonb,
  recommendations jsonb default '[]'::jsonb,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.quiz_attempts enable row level security;

create policy "Users view own attempts"
  on public.quiz_attempts for select
  using (auth.uid() = user_id);

create policy "Users insert own attempts"
  on public.quiz_attempts for insert
  with check (auth.uid() = user_id);

create policy "Users update own attempts"
  on public.quiz_attempts for update
  using (auth.uid() = user_id);

create policy "Users delete own attempts"
  on public.quiz_attempts for delete
  using (auth.uid() = user_id);

create trigger update_quiz_attempts_updated_at
  before update on public.quiz_attempts
  for each row execute function public.update_updated_at_column();

-- ============ SAVED CAREERS ============
create table public.saved_careers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  career_id uuid not null references public.careers(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, career_id)
);

alter table public.saved_careers enable row level security;

create policy "Users view own saved careers"
  on public.saved_careers for select using (auth.uid() = user_id);

create policy "Users insert own saved careers"
  on public.saved_careers for insert with check (auth.uid() = user_id);

create policy "Users delete own saved careers"
  on public.saved_careers for delete using (auth.uid() = user_id);

-- ============ CHAT CONVERSATIONS ============
create table public.chat_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New chat',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.chat_conversations enable row level security;

create policy "Users view own conversations"
  on public.chat_conversations for select using (auth.uid() = user_id);

create policy "Users insert own conversations"
  on public.chat_conversations for insert with check (auth.uid() = user_id);

create policy "Users update own conversations"
  on public.chat_conversations for update using (auth.uid() = user_id);

create policy "Users delete own conversations"
  on public.chat_conversations for delete using (auth.uid() = user_id);

create trigger update_chat_conversations_updated_at
  before update on public.chat_conversations
  for each row execute function public.update_updated_at_column();

-- ============ CHAT MESSAGES ============
create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.chat_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  created_at timestamptz not null default now()
);

alter table public.chat_messages enable row level security;

create policy "Users view own messages"
  on public.chat_messages for select using (auth.uid() = user_id);

create policy "Users insert own messages"
  on public.chat_messages for insert with check (auth.uid() = user_id);

create policy "Users delete own messages"
  on public.chat_messages for delete using (auth.uid() = user_id);

create index idx_chat_messages_conversation on public.chat_messages(conversation_id, created_at);
create index idx_quiz_attempts_user on public.quiz_attempts(user_id, created_at desc);
create index idx_saved_careers_user on public.saved_careers(user_id);