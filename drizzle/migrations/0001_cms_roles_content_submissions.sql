create type public.app_role as enum ('super_admin','executive','content_manager','product_manager','hr_manager','distribution_manager','qa_manager','customer_service','reviewer');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  created_at timestamptz not null default now()
);
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
create table public.admin_invites (
  email text primary key,
  role public.app_role not null,
  created_at timestamptz not null default now()
);
create table public.audit_logs (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid,
  action text not null,
  table_name text not null,
  row_id text
);
create index audit_logs_at_idx on public.audit_logs (at desc);

grant select on public.profiles to authenticated;
grant all on public.profiles to service_role;
grant select, insert, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
grant select, insert, delete on public.admin_invites to authenticated;
grant all on public.admin_invites to service_role;
grant select on public.audit_logs to authenticated;
grant all on public.audit_logs to service_role;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.admin_invites enable row level security;
alter table public.audit_logs enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.can_manage(_module text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_roles r
    where r.user_id = auth.uid() and (
      r.role = 'super_admin'
      or (_module in ('content','media') and r.role = 'content_manager')
      or (_module in ('organization','media') and r.role in ('content_manager','hr_manager'))
      or (_module in ('distribution','media') and r.role = 'distribution_manager')
      or (_module = 'quality' and r.role = 'qa_manager')
      or (_module = 'cooperation' and r.role in ('customer_service','distribution_manager'))
      or (_module = 'careers' and r.role = 'hr_manager')
    )
  )
$$;

create or replace function public.can_view(_module text)
returns boolean language sql stable security definer set search_path = public as $$
  select public.can_manage(_module) or exists (
    select 1 from public.user_roles r
    where r.user_id = auth.uid() and (
      r.role = 'executive'
      or (r.role = 'reviewer' and _module in ('content','organization','distribution','media'))
    )
  )
$$;

create or replace function public.log_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare _row jsonb;
begin
  _row := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  insert into public.audit_logs (actor, action, table_name, row_id)
  values (auth.uid(), tg_op, tg_table_name, coalesce(_row->>'id', _row->>'key', _row->>'email'));
  return null;
end $$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, coalesce(new.email, ''), new.raw_user_meta_data->>'full_name')
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role)
  select new.id, i.role from public.admin_invites i where lower(i.email) = lower(new.email)
  on conflict do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
revoke execute on function public.can_manage(text) from public, anon;
grant execute on function public.can_manage(text) to authenticated, service_role;
revoke execute on function public.can_view(text) from public, anon;
grant execute on function public.can_view(text) to authenticated, service_role;
revoke execute on function public.log_change() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create policy "Own profile or user managers" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.can_view('users')));
create policy "Own roles or user managers" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.can_view('users')));
create policy "Super admins grant roles" on public.user_roles for insert to authenticated
  with check ((select public.can_manage('users')));
create policy "Super admins revoke roles" on public.user_roles for delete to authenticated
  using ((select public.can_manage('users')));
create policy "Super admins read invites" on public.admin_invites for select to authenticated
  using ((select public.can_manage('users')));
create policy "Super admins add invites" on public.admin_invites for insert to authenticated
  with check ((select public.can_manage('users')));
create policy "Super admins remove invites" on public.admin_invites for delete to authenticated
  using ((select public.can_manage('users')));
create policy "Leadership reads audit log" on public.audit_logs for select to authenticated
  using ((select public.can_view('users')));

-- Published content -------------------------------------------------------
create table public.company_documents (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null default '{}'::jsonb,
  category text not null default 'other',
  issuing_authority jsonb not null default '{}'::jsonb,
  issue_date date,
  expiry_date date,
  description jsonb not null default '{}'::jsonb,
  language text not null default 'fa',
  file_path text,
  verified boolean not null default false,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.departments (
  id uuid primary key default gen_random_uuid(),
  name jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.staff_members (
  id uuid primary key default gen_random_uuid(),
  name jsonb not null default '{}'::jsonb,
  job_title jsonb not null default '{}'::jsonb,
  department_id uuid references public.departments(id) on delete set null,
  parent_id uuid references public.staff_members(id) on delete set null,
  level text not null default 'officer',
  status text not null default 'active',
  responsibilities jsonb not null default '{}'::jsonb,
  bio jsonb not null default '{}'::jsonb,
  email text,
  phone text,
  photo_path text,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index staff_members_parent_idx on public.staff_members (parent_id);
create index staff_members_department_idx on public.staff_members (department_id);
create table public.commercial_zones (
  id uuid primary key default gen_random_uuid(),
  name jsonb not null default '{}'::jsonb,
  description jsonb not null default '{}'::jsonb,
  manager_name text,
  contact text,
  status text not null default 'planned',
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.provinces (
  id text primary key,
  name jsonb not null default '{}'::jsonb,
  zone_id uuid references public.commercial_zones(id) on delete set null,
  status text not null default 'open',
  representative text,
  contact text,
  coverage jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index provinces_zone_idx on public.provinces (zone_id);
create table public.distribution_locations (
  id uuid primary key default gen_random_uuid(),
  province_id text references public.provinces(id) on delete set null,
  city jsonb not null default '{}'::jsonb,
  address jsonb not null default '{}'::jsonb,
  office_type text not null default 'office',
  representative text,
  manager text,
  contact text,
  status text not null default 'planned',
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index distribution_locations_province_idx on public.distribution_locations (province_id);
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  name jsonb not null default '{}'::jsonb,
  category text not null default 'pharmacy',
  description jsonb not null default '{}'::jsonb,
  website text,
  logo_path text,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author text not null default '',
  position jsonb not null default '{}'::jsonb,
  organization text,
  quote jsonb not null default '{}'::jsonb,
  photo_path text,
  permission_granted boolean not null default false,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.events (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null default '{}'::jsonb,
  category text not null default 'meeting',
  event_date date,
  location jsonb not null default '{}'::jsonb,
  description jsonb not null default '{}'::jsonb,
  registration_info jsonb not null default '{}'::jsonb,
  image_path text,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.news_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title jsonb not null default '{}'::jsonb,
  excerpt jsonb not null default '{}'::jsonb,
  body jsonb not null default '{}'::jsonb,
  category text not null default 'company',
  author text,
  image_path text,
  published_at timestamptz not null default now(),
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index news_articles_published_at_idx on public.news_articles (published_at desc);
create table public.job_vacancies (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null default '{}'::jsonb,
  department jsonb not null default '{}'::jsonb,
  location jsonb not null default '{}'::jsonb,
  employment_type text not null default 'full_time',
  description jsonb not null default '{}'::jsonb,
  requirements jsonb not null default '{}'::jsonb,
  deadline date,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.content_blocks (
  id uuid primary key default gen_random_uuid(),
  page text not null,
  title jsonb not null default '{}'::jsonb,
  body jsonb not null default '{}'::jsonb,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index content_blocks_page_idx on public.content_blocks (page, sort_order);
create table public.site_settings (
  key text primary key,
  value text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
declare t record;
begin
  for t in select * from (values
    ('company_documents','content','published and verified'),
    ('departments','organization','true'),
    ('staff_members','organization','published'),
    ('commercial_zones','distribution','published'),
    ('provinces','distribution','true'),
    ('distribution_locations','distribution','published'),
    ('clients','content','published'),
    ('testimonials','content','published and permission_granted'),
    ('events','content','published'),
    ('news_articles','content','published and published_at <= now()'),
    ('job_vacancies','careers','published'),
    ('content_blocks','content','published'),
    ('site_settings','content','true')
  ) as x(tbl, module, visible)
  loop
    execute format('grant select on public.%I to anon', t.tbl);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t.tbl);
    execute format('grant all on public.%I to service_role', t.tbl);
    execute format('alter table public.%I enable row level security', t.tbl);
    execute format('create policy "Visitors read visible rows" on public.%I for select to anon using (%s)', t.tbl, t.visible);
    execute format('create policy "Visible rows or staff" on public.%I for select to authenticated using ((%s) or (select public.can_view(%L)))', t.tbl, t.visible, t.module);
    execute format('create policy "Managers insert" on public.%I for insert to authenticated with check ((select public.can_manage(%L)))', t.tbl, t.module);
    execute format('create policy "Managers update" on public.%I for update to authenticated using ((select public.can_manage(%L))) with check ((select public.can_manage(%L)))', t.tbl, t.module, t.module);
    execute format('create policy "Managers delete" on public.%I for delete to authenticated using ((select public.can_manage(%L)))', t.tbl, t.module);
    execute format('create trigger audit_change after insert or update or delete on public.%I for each row execute function public.log_change()', t.tbl);
    execute format('create trigger touch_updated before update on public.%I for each row execute function public.touch_updated_at()', t.tbl);
  end loop;
end $$;

-- Private submissions -----------------------------------------------------
create table public.cooperation_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null,
  full_name text not null,
  organization text,
  email text not null,
  phone text,
  province text,
  message text,
  details jsonb not null default '{}'::jsonb,
  attachments text[] not null default '{}',
  locale text not null default 'en',
  status text not null default 'new',
  assigned_to text,
  internal_notes text
);
create table public.quality_reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null,
  full_name text not null,
  organization text,
  email text not null,
  phone text,
  province text,
  message text,
  details jsonb not null default '{}'::jsonb,
  attachments text[] not null default '{}',
  locale text not null default 'en',
  status text not null default 'new',
  assigned_to text,
  internal_notes text
);
create table public.feedback_submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null default 'feedback',
  full_name text not null,
  organization text,
  email text not null,
  phone text,
  province text,
  message text,
  details jsonb not null default '{}'::jsonb,
  attachments text[] not null default '{}',
  locale text not null default 'en',
  status text not null default 'new',
  assigned_to text,
  internal_notes text
);
create table public.job_applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null default 'application',
  vacancy_id uuid references public.job_vacancies(id) on delete set null,
  full_name text not null,
  organization text,
  email text not null,
  phone text,
  province text,
  message text,
  details jsonb not null default '{}'::jsonb,
  attachments text[] not null default '{}',
  locale text not null default 'en',
  status text not null default 'received',
  assigned_to text,
  internal_notes text
);
create index job_applications_vacancy_idx on public.job_applications (vacancy_id);
alter table public.contact_submissions
  add column status text not null default 'new',
  add column assigned_to text,
  add column internal_notes text;

do $$
declare t record;
begin
  for t in select * from (values
    ('cooperation_requests','cooperation'),
    ('quality_reports','quality'),
    ('feedback_submissions','cooperation'),
    ('job_applications','careers'),
    ('contact_submissions','cooperation')
  ) as x(tbl, module)
  loop
    execute format('grant select, update, delete on public.%I to authenticated', t.tbl);
    execute format('grant all on public.%I to service_role', t.tbl);
    execute format('alter table public.%I enable row level security', t.tbl);
    execute format('create policy "Staff read submissions" on public.%I for select to authenticated using ((select public.can_view(%L)))', t.tbl, t.module);
    execute format('create policy "Managers update submissions" on public.%I for update to authenticated using ((select public.can_manage(%L))) with check ((select public.can_manage(%L)))', t.tbl, t.module, t.module);
    execute format('create policy "Managers delete submissions" on public.%I for delete to authenticated using ((select public.can_manage(%L)))', t.tbl, t.module);
    execute format('create index if not exists %I on public.%I (created_at desc)', t.tbl || '_created_idx', t.tbl);
    execute format('create trigger audit_change after update or delete on public.%I for each row execute function public.log_change()', t.tbl);
  end loop;
end $$;

-- Files: first folder of the path names the module; media/ holds published images.
create policy "Visitors read published images" on storage.objects for select to anon
  using (bucket_id = 'private' and (storage.foldername(name))[1] = 'media');
create policy "Staff read module files" on storage.objects for select to authenticated
  using (bucket_id = 'private' and ((storage.foldername(name))[1] = 'media' or public.can_view((storage.foldername(name))[1])));
create policy "Managers upload module files" on storage.objects for insert to authenticated
  with check (bucket_id = 'private' and public.can_manage((storage.foldername(name))[1]));
create policy "Managers replace module files" on storage.objects for update to authenticated
  using (bucket_id = 'private' and public.can_manage((storage.foldername(name))[1]))
  with check (bucket_id = 'private' and public.can_manage((storage.foldername(name))[1]));
create policy "Managers delete module files" on storage.objects for delete to authenticated
  using (bucket_id = 'private' and public.can_manage((storage.foldername(name))[1]));

-- Starting data from the company's own material ---------------------------
insert into public.admin_invites (email, role) values ('info@afghantolo.com', 'super_admin');

insert into public.commercial_zones (sort_order, published, status, name) values
  (1, true, 'planned', '{"en":"Central","fa":"مرکز","ps":"مرکز"}'),
  (2, true, 'planned', '{"en":"East","fa":"شرق","ps":"ختیځ"}'),
  (3, true, 'planned', '{"en":"South-East","fa":"جنوب شرق","ps":"سویل ختیځ"}'),
  (4, true, 'planned', '{"en":"South","fa":"جنوب","ps":"سویل"}'),
  (5, true, 'planned', '{"en":"West","fa":"غرب","ps":"لویدیځ"}'),
  (6, true, 'planned', '{"en":"North","fa":"شمال","ps":"شمال"}'),
  (7, true, 'planned', '{"en":"North-East","fa":"شمال شرق","ps":"شمال ختیځ"}'),
  (8, true, 'planned', '{"en":"Central Highlands","fa":"ارتفاعات مرکزی","ps":"مرکزي لوړې سیمې"}');

insert into public.provinces (id, sort_order, status, zone_id, name)
select p.id, p.ord, p.status, z.id, p.name::jsonb
from (values
  ('kabul', 1, 1, 'hq', '{"en":"Kabul","fa":"کابل","ps":"کابل"}'),
  ('parwan', 2, 1, 'open', '{"en":"Parwan","fa":"پروان","ps":"پروان"}'),
  ('kapisa', 3, 1, 'open', '{"en":"Kapisa","fa":"کاپیسا","ps":"کاپیسا"}'),
  ('panjshir', 4, 1, 'open', '{"en":"Panjshir","fa":"پنجشیر","ps":"پنجشیر"}'),
  ('maidan-wardak', 5, 1, 'open', '{"en":"Maidan Wardak","fa":"میدان وردک","ps":"میدان وردګ"}'),
  ('logar', 6, 1, 'open', '{"en":"Logar","fa":"لوگر","ps":"لوګر"}'),
  ('nangarhar', 7, 2, 'open', '{"en":"Nangarhar","fa":"ننگرهار","ps":"ننګرهار"}'),
  ('laghman', 8, 2, 'open', '{"en":"Laghman","fa":"لغمان","ps":"لغمان"}'),
  ('kunar', 9, 2, 'open', '{"en":"Kunar","fa":"کنر","ps":"کونړ"}'),
  ('nuristan', 10, 2, 'open', '{"en":"Nuristan","fa":"نورستان","ps":"نورستان"}'),
  ('paktia', 11, 3, 'open', '{"en":"Paktia","fa":"پکتیا","ps":"پکتیا"}'),
  ('paktika', 12, 3, 'open', '{"en":"Paktika","fa":"پکتیکا","ps":"پکتیکا"}'),
  ('khost', 13, 3, 'open', '{"en":"Khost","fa":"خوست","ps":"خوست"}'),
  ('ghazni', 14, 3, 'open', '{"en":"Ghazni","fa":"غزنی","ps":"غزني"}'),
  ('kandahar', 15, 4, 'open', '{"en":"Kandahar","fa":"کندهار","ps":"کندهار"}'),
  ('helmand', 16, 4, 'open', '{"en":"Helmand","fa":"هلمند","ps":"هلمند"}'),
  ('zabul', 17, 4, 'open', '{"en":"Zabul","fa":"زابل","ps":"زابل"}'),
  ('uruzgan', 18, 4, 'open', '{"en":"Uruzgan","fa":"ارزگان","ps":"ارزګان"}'),
  ('herat', 19, 5, 'open', '{"en":"Herat","fa":"هرات","ps":"هرات"}'),
  ('farah', 20, 5, 'open', '{"en":"Farah","fa":"فراه","ps":"فراه"}'),
  ('badghis', 21, 5, 'open', '{"en":"Badghis","fa":"بادغیس","ps":"بادغیس"}'),
  ('ghor', 22, 5, 'open', '{"en":"Ghor","fa":"غور","ps":"غور"}'),
  ('nimroz', 23, 5, 'open', '{"en":"Nimroz","fa":"نیمروز","ps":"نیمروز"}'),
  ('balkh', 24, 6, 'open', '{"en":"Balkh","fa":"بلخ","ps":"بلخ"}'),
  ('jawzjan', 25, 6, 'open', '{"en":"Jawzjan","fa":"جوزجان","ps":"جوزجان"}'),
  ('faryab', 26, 6, 'open', '{"en":"Faryab","fa":"فاریاب","ps":"فاریاب"}'),
  ('sar-e-pol', 27, 6, 'open', '{"en":"Sar-e Pol","fa":"سرپل","ps":"سرپل"}'),
  ('samangan', 28, 6, 'open', '{"en":"Samangan","fa":"سمنگان","ps":"سمنګان"}'),
  ('kunduz', 29, 7, 'open', '{"en":"Kunduz","fa":"کندز","ps":"کندز"}'),
  ('takhar', 30, 7, 'open', '{"en":"Takhar","fa":"تخار","ps":"تخار"}'),
  ('badakhshan', 31, 7, 'open', '{"en":"Badakhshan","fa":"بدخشان","ps":"بدخشان"}'),
  ('baghlan', 32, 7, 'open', '{"en":"Baghlan","fa":"بغلان","ps":"بغلان"}'),
  ('bamyan', 33, 8, 'open', '{"en":"Bamyan","fa":"بامیان","ps":"بامیان"}'),
  ('daykundi', 34, 8, 'open', '{"en":"Daykundi","fa":"دایکندی","ps":"دایکندي"}')
) as p(id, ord, zone_no, status, name)
join public.commercial_zones z on z.sort_order = p.zone_no;

with chairman as (
  insert into public.staff_members (name, job_title, level, status, published, sort_order)
  values ('{"en":"Haji Seyed Nasim Banuri","fa":"الحاج سید نسیم بنوری","ps":"الحاج سید نسیم بنوري"}', '{"en":"Chairman","fa":"رئیس شرکت","ps":"د شرکت رئیس"}', 'chairman', 'active', true, 1)
  returning id
)
insert into public.staff_members (name, job_title, level, status, published, sort_order, parent_id)
select '{"en":"Haji Mohammad Aziz Fazli","fa":"حاجی محمد عزیز فضلی","ps":"حاجي محمد عزیز فضلي"}'::jsonb, '{"en":"Vice Chairman","fa":"معاون شرکت","ps":"د شرکت مرستیال"}'::jsonb, 'vice_chairman', 'active', true, 2, id from chairman;