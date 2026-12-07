-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor

-- 1. Tabel Profil Pengguna
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Pejuang CASN',
  email text not null,
  target_instansi text default '',
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Helper aman agar policy admin tidak menyebabkan rekursi RLS (S2)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Trigger mencegah user biasa menaikkan role dirinya menjadi 'admin' (S1)
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Tidak diizinkan mengubah role pengguna';
  end if;
  return new;
end;
$$;

drop trigger if exists check_profile_role_update on public.profiles;
create trigger check_profile_role_update
  before update on public.profiles
  for each row execute procedure public.prevent_role_escalation();

drop policy if exists "User dapat melihat profil sendiri" on public.profiles;
create policy "User dapat melihat profil sendiri"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "User dapat memperbarui profil sendiri" on public.profiles;
create policy "User dapat memperbarui profil sendiri"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- Trigger otomatis membuat profil saat user mendaftar di Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, email, target_instansi, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'Pejuang CASN'),
    new.email,
    coalesce(new.raw_user_meta_data->>'target_instansi', ''),
    'user'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Tabel Riwayat Hasil Simulasi CAT
create table if not exists public.cat_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  total integer not null,
  max_total integer not null,
  twk integer not null,
  tiu integer not null,
  tkp integer not null,
  passed_all boolean not null default false,
  answered_count integer not null default 0,
  total_questions integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.cat_results enable row level security;

drop policy if exists "User kelola hasil CAT sendiri" on public.cat_results;
create policy "User kelola hasil CAT sendiri"
  on public.cat_results for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id);

-- 3. Tabel Bookmark Soal per Akun
create table if not exists public.user_bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

alter table public.user_bookmarks enable row level security;

drop policy if exists "User kelola bookmark sendiri" on public.user_bookmarks;
create policy "User kelola bookmark sendiri"
  on public.user_bookmarks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Tabel Target Formasi per Akun
create table if not exists public.user_target_formasi (
  user_id uuid not null references auth.users(id) on delete cascade,
  formasi_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, formasi_id)
);

alter table public.user_target_formasi enable row level security;

drop policy if exists "User kelola target formasi sendiri" on public.user_target_formasi;
create policy "User kelola target formasi sendiri"
  on public.user_target_formasi for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. Tabel Kotak Saran & Reviu
create table if not exists public.feedbacks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  category text not null check (category in ('Reviu Umum', 'Saran Fitur', 'Koreksi Soal', 'Laporan Bug')),
  rating integer not null check (rating between 1 and 5),
  message text not null check (char_length(message) <= 1000),
  created_at timestamptz not null default now()
);

alter table public.feedbacks enable row level security;

drop policy if exists "Admin dapat melihat semua saran" on public.feedbacks;
create policy "Admin dapat melihat semua saran"
  on public.feedbacks for select
  using (public.is_admin());

drop policy if exists "User login dapat mengirim saran" on public.feedbacks;
drop policy if exists "Pengunjung dapat mengirim saran" on public.feedbacks;
create policy "Pengunjung dapat mengirim saran"
  on public.feedbacks for insert
  with check (
    char_length(message) between 1 and 1000
    and rating between 1 and 5
  );

drop policy if exists "Admin dapat menghapus saran" on public.feedbacks;
create policy "Admin dapat menghapus saran"
  on public.feedbacks for delete
  using (public.is_admin());
