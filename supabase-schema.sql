-- Run this in your Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Enum for role
create type user_role as enum ('admin', 'guru');

-- Users table (linked to Supabase Auth)
create table users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  role user_role not null default 'guru'
);

-- Classes
create table classes (
  id uuid primary key default uuid_generate_v4(),
  name text not null
);

-- Subjects
create table subjects (
  id uuid primary key default uuid_generate_v4(),
  name text not null
);

-- Teacher assignments (guru mengajar kelas & mapel)
create table teacher_assignments (
  id uuid primary key default uuid_generate_v4(),
  teacher_id uuid not null references users(id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  subject_id uuid not null references subjects(id) on delete cascade,
  created_at timestamp with time zone default now(),
  unique(teacher_id, class_id, subject_id)
);

-- Assignments (PR)
create table assignments (
  id uuid primary key default uuid_generate_v4(),
  teacher_assignment_id uuid not null references teacher_assignments(id) on delete cascade,
  title text not null,
  description text default '',
  due_date date not null,
  created_at timestamp with time zone default now()
);

-- Homeroom teachers (Wali Kelas)
create table homeroom_teachers (
  id uuid primary key default uuid_generate_v4(),
  class_id uuid not null unique references classes(id) on delete cascade,
  teacher_id uuid not null references users(id) on delete cascade,
  created_at timestamp with time zone default now()
);

alter table homeroom_teachers enable row level security;
create policy "Public can read homeroom_teachers" on homeroom_teachers for select using (true);
create policy "Admin can manage homeroom_teachers" on homeroom_teachers for all using (
  exists (select 1 from users where id = auth.uid() and role = 'admin')
);

-- Exams (Jadwal Ulangan)
create type exam_type as enum ('harian', 'tengah_semester', 'semester');

create table exams (
  id uuid primary key default uuid_generate_v4(),
  teacher_assignment_id uuid not null references teacher_assignments(id) on delete cascade,
  title text not null,
  description text default '',
  exam_date date not null,
  exam_type exam_type not null default 'harian',
  created_at timestamp with time zone default now()
);

-- =====================
-- ROW LEVEL SECURITY
-- =====================

alter table users enable row level security;
alter table classes enable row level security;
alter table subjects enable row level security;
alter table teacher_assignments enable row level security;
alter table assignments enable row level security;

-- Exams RLS
alter table exams enable row level security;
create policy "Public can read exams" on exams for select using (true);
create policy "Guru can insert own exams" on exams for insert with check (
  exists (
    select 1 from teacher_assignments ta
    where ta.id = teacher_assignment_id and ta.teacher_id = auth.uid()
  )
);
create policy "Guru can delete own exams" on exams for delete using (
  exists (
    select 1 from teacher_assignments ta
    join exams ex on ex.teacher_assignment_id = ta.id
    where ex.id = exams.id and ta.teacher_id = auth.uid()
  )
);
create policy "Admin can manage exams" on exams for all using (
  exists (select 1 from users where id = auth.uid() and role = 'admin')
);

-- Users: only self or admin can read
create policy "Users can read own data" on users for select using (auth.uid() = id);
create policy "Admin can read all users" on users for select using (
  exists (select 1 from users where id = auth.uid() and role = 'admin')
);
create policy "Admin can insert users" on users for insert with check (
  exists (select 1 from users where id = auth.uid() and role = 'admin')
);

-- Classes: public read, admin write
create policy "Public can read classes" on classes for select using (true);
create policy "Admin can manage classes" on classes for all using (
  exists (select 1 from users where id = auth.uid() and role = 'admin')
);

-- Subjects: public read, admin write
create policy "Public can read subjects" on subjects for select using (true);
create policy "Admin can manage subjects" on subjects for all using (
  exists (select 1 from users where id = auth.uid() and role = 'admin')
);

-- Teacher assignments: public read, admin write, guru read own
create policy "Public can read teacher_assignments" on teacher_assignments for select using (true);
create policy "Admin can manage teacher_assignments" on teacher_assignments for all using (
  exists (select 1 from users where id = auth.uid() and role = 'admin')
);

-- Assignments (PR): public read, guru insert/update own
create policy "Public can read assignments" on assignments for select using (true);
create policy "Guru can insert own assignments" on assignments for insert with check (
  exists (
    select 1 from teacher_assignments ta
    where ta.id = teacher_assignment_id and ta.teacher_id = auth.uid()
  )
);
create policy "Guru can update own assignments" on assignments for update using (
  exists (
    select 1 from teacher_assignments ta
    join assignments a on a.teacher_assignment_id = ta.id
    where a.id = assignments.id and ta.teacher_id = auth.uid()
  )
);
create policy "Guru can delete own assignments" on assignments for delete using (
  exists (
    select 1 from teacher_assignments ta
    join assignments a on a.teacher_assignment_id = ta.id
    where a.id = assignments.id and ta.teacher_id = auth.uid()
  )
);

-- =====================
-- SEED DATA (optional)
-- =====================

-- Insert admin user (after creating via Supabase Auth dashboard)
-- insert into users (id, name, email, role) values ('<auth-user-id>', 'Admin', 'admin@sekolah.com', 'admin');

-- Sample classes
insert into classes (name) values ('Kelas 1A'), ('Kelas 1B'), ('Kelas 2A'), ('Kelas 2B'), ('Kelas 3A'), ('Kelas 3B'), ('Kelas 4A'), ('Kelas 4B'), ('Kelas 5A'), ('Kelas 5B'), ('Kelas 6A'), ('Kelas 6B');

-- Sample subjects
insert into subjects (name) values ('Matematika'), ('Bahasa Indonesia'), ('IPA'), ('IPS'), ('PKn'), ('Bahasa Inggris'), ('Agama'), ('PJOK'), ('SBdP');
