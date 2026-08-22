-- Academic data tables backing the student dashboard.
-- Assumes an existing `students` table with columns:
--   id (text/pk, e.g. "BTI/EET/24/031"), name, email, program, year,
--   avatar_url, must_change_password
-- and that each student authenticates via Supabase Auth using that same
-- `email`, matching the pattern already used in src/lib/students.ts.

-- ── Academic results ─────────────────────────────────────────────────────
create table if not exists results (
  id uuid primary key default gen_random_uuid(),
  student_id text not null references students(id) on delete cascade,
  semester text not null,               -- e.g. "Semester 2, 2023/24"
  course_name text not null,
  course_code text not null,
  credit int not null check (credit > 0),
  score int not null check (score between 0 and 100),
  grade text not null,                  -- e.g. "A", "B+", "C"
  remark text not null default 'Pass',
  published_at timestamptz not null default now()
);

create index if not exists results_student_id_idx on results(student_id);
create index if not exists results_student_semester_idx on results(student_id, semester);

alter table results enable row level security;

create policy "Students can view own results"
  on results for select
  using (student_id = (select id from students where email = auth.jwt() ->> 'email'));

-- ── Reading materials (institute-wide, not per-student) ─────────────────
create table if not exists materials (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  course_code text not null,
  category text not null,               -- e.g. "Electrical Engineering"
  lecturer_name text not null,
  file_url text not null,               -- Supabase Storage public/signed URL
  file_type text not null default 'PDF',
  file_size_bytes bigint,
  published_at timestamptz not null default now()
);

create index if not exists materials_category_idx on materials(category);

alter table materials enable row level security;

create policy "Authenticated students can view materials"
  on materials for select
  to authenticated
  using (true);

-- ── Assigned industrial attachment placements ───────────────────────────
create table if not exists placements (
  id uuid primary key default gen_random_uuid(),
  student_id text not null references students(id) on delete cascade,
  company text not null,
  department text not null,
  location text not null,
  start_date date not null,
  end_date date not null,
  supervisor_name text not null,
  supervisor_phone text,
  supervisor_email text,
  status text not null default 'Confirmed', -- Confirmed | Pending | Cancelled
  remarks text,
  created_at timestamptz not null default now()
);

create index if not exists placements_student_id_idx on placements(student_id);

alter table placements enable row level security;

create policy "Students can view own placement"
  on placements for select
  using (student_id = (select id from students where email = auth.jwt() ->> 'email'));

-- ── Self-placement requests (student-submitted, lecturer-approved) ──────
create table if not exists self_placement_requests (
  id uuid primary key default gen_random_uuid(),
  student_id text not null references students(id) on delete cascade,
  company text not null,
  location text not null,
  department text not null,
  supervisor_name text not null,
  supervisor_email text not null,
  supervisor_phone text not null,
  start_date date not null,
  end_date date not null,
  reason text not null,
  status text not null default 'Pending', -- Pending | Approved | Rejected
  created_at timestamptz not null default now()
);

create index if not exists self_placement_requests_student_id_idx on self_placement_requests(student_id);

alter table self_placement_requests enable row level security;

create policy "Students can view own self-placement requests"
  on self_placement_requests for select
  using (student_id = (select id from students where email = auth.jwt() ->> 'email'));

create policy "Students can submit self-placement requests"
  on self_placement_requests for insert
  with check (student_id = (select id from students where email = auth.jwt() ->> 'email'));

-- ── Activity feed (per-student or institute-wide when student_id is null) ─
create table if not exists activity_log (
  id uuid primary key default gen_random_uuid(),
  student_id text references students(id) on delete cascade, -- null = broadcast to all
  action text not null,
  icon text not null default '📌',
  activity_type text not null default 'general', -- result | material | placement | fee | general
  occurred_at timestamptz not null default now()
);

create index if not exists activity_log_student_id_idx on activity_log(student_id);
create index if not exists activity_log_occurred_at_idx on activity_log(occurred_at desc);

alter table activity_log enable row level security;

create policy "Students can view own or broadcast activity"
  on activity_log for select
  using (
    student_id is null
    or student_id = (select id from students where email = auth.jwt() ->> 'email')
  );

-- ── Institute-wide calendar events ───────────────────────────────────────
create table if not exists calendar_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date date not null,
  created_at timestamptz not null default now()
);

create index if not exists calendar_events_event_date_idx on calendar_events(event_date);

alter table calendar_events enable row level security;

create policy "Authenticated students can view events"
  on calendar_events for select
  to authenticated
  using (true);
