-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor

-- 1. Tabel Profil Pengguna (otomatis terisi saat user daftar)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Pejuang CASN',
  email text not null,
  target_instansi text default '',
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "User dapat melihat profil sendiri"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Admin dapat melihat semua profil"
  on public.profiles for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

create policy "User dapat memperbarui profil sendiri"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Admin dapat memperbarui role pengguna"
  on public.profiles for update
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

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

create policy "User kelola hasil CAT sendiri"
  on public.cat_results for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Admin lihat semua hasil CAT"
  on public.cat_results for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- 3. Tabel Bookmark Soal per Akun
create table if not exists public.user_bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

alter table public.user_bookmarks enable row level security;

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

create policy "User kelola target formasi sendiri"
  on public.user_target_formasi for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. Tabel Kotak Saran & Reviu
create table if not exists public.feedbacks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  category text not null,
  rating integer not null check (rating between 1 and 5),
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.feedbacks enable row level security;

create policy "Semua user login dapat melihat & mengirim saran"
  on public.feedbacks for select
  using (auth.role() = 'authenticated');

create policy "User login dapat mengirim saran"
  on public.feedbacks for insert
  with check (auth.uid() = user_id);

create policy "Admin dapat menghapus saran"
  on public.feedbacks for delete
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );
