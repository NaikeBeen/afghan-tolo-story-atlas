create or replace function public.new_reference() returns text
language sql volatile set search_path = public as $$
  select 'AT-' || string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + (get_byte(r.b, i) % 31), 1), '')
  from (select decode(replace(gen_random_uuid()::text, '-', ''), 'hex') as b) r, unnest(array[0,1,2,3,4,5,10,11]) as i
$$;

do $$
declare t text;
begin
  foreach t in array array['contact_submissions','cooperation_requests','quality_reports','feedback_submissions','job_applications'] loop
    execute format('alter table public.%I add column if not exists reference text not null default public.new_reference()', t);
    execute format('alter table public.%I add column if not exists department text', t);
    execute format('alter table public.%I add column if not exists client_token uuid', t);
    execute format('alter table public.%I add column if not exists notified_at timestamptz', t);
    execute format('create unique index if not exists %I on public.%I (reference)', t || '_reference_key', t);
    execute format('create unique index if not exists %I on public.%I (client_token)', t || '_client_token_key', t);
  end loop;
end $$;

create table public.form_routing (
  form text primary key,
  department text not null,
  recipient_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.form_routing to authenticated;
grant all on public.form_routing to service_role;
alter table public.form_routing enable row level security;
create policy "Staff view routing" on public.form_routing for select to authenticated using ((select public.can_view('users')));
create policy "Admins add routing" on public.form_routing for insert to authenticated with check ((select public.can_manage('users')));
create policy "Admins change routing" on public.form_routing for update to authenticated using ((select public.can_manage('users'))) with check ((select public.can_manage('users')));
create policy "Admins remove routing" on public.form_routing for delete to authenticated using ((select public.can_manage('users')));
create trigger form_routing_touch before update on public.form_routing for each row execute function public.touch_updated_at();

insert into public.form_routing (form, department) values
  ('contact:general', 'Customer Service / Administration'),
  ('contact:product', 'Product / Sales Department'),
  ('contact:wholesale', 'Sales / Commercial Department'),
  ('contact:distribution', 'Distribution Management'),
  ('contact:manufacturer', 'Executive Management / Business Development'),
  ('contact:equipment', 'Sales / Commercial Department'),
  ('contact:other', 'Customer Service / Administration'),
  ('representation', 'Distribution Management'),
  ('wholesale', 'Sales / Commercial Department'),
  ('healthcare', 'Commercial / Supply Department'),
  ('manufacturer', 'Executive Management / Business Development'),
  ('scientific', 'Scientific Affairs'),
  ('complaint', 'Quality Assurance'),
  ('adverse', 'Quality Assurance'),
  ('feedback', 'Customer Service / Administration'),
  ('application', 'Human Resources');

create or replace function public.submit_public_form(
  _form text, _locale text, _values jsonb,
  _attachments text[] default '{}', _ref uuid default null, _token uuid default null
) returns text
language plpgsql security definer set search_path = public as $$
declare
  _table text; _folder text; _reference text; _dept text;
  _name text; _email text; _phone text; _prov text; _msg text; _details jsonb; _vacancy uuid; _inquiry text; _path text;
begin
  if _form = 'contact' then _table := 'contact_submissions'; _folder := null;
  elsif _form in ('representation','wholesale','healthcare','manufacturer','scientific') then _table := 'cooperation_requests'; _folder := 'cooperation';
  elsif _form in ('complaint','adverse') then _table := 'quality_reports'; _folder := 'quality';
  elsif _form = 'feedback' then _table := 'feedback_submissions'; _folder := 'cooperation';
  elsif _form = 'application' then _table := 'job_applications'; _folder := 'careers';
  else raise exception 'invalid form' using errcode = '22023';
  end if;
  if _locale is null or _locale not in ('en','fa','ps') then raise exception 'invalid locale' using errcode = '22023'; end if;
  if _values is null or jsonb_typeof(_values) <> 'object' or length(_values::text) > 40000
     or (select count(*) from jsonb_object_keys(_values)) > 30
     or exists (select 1 from jsonb_each(_values) e where jsonb_typeof(e.value) <> 'string' or length(e.value #>> '{}') > 4000 or e.key !~ '^[a-z_]{1,40}$')
  then raise exception 'invalid answers' using errcode = '22023'; end if;

  _name := btrim(coalesce(_values->>'full_name', ''));
  _email := btrim(coalesce(_values->>'email', ''));
  _phone := btrim(coalesce(_values->>'phone', ''));
  _prov := nullif(btrim(coalesce(_values->>'province', '')), '');
  _msg := btrim(coalesce(_values->>'message', ''));
  if length(_name) < 2 or length(_name) > 200 then raise exception 'invalid name' using errcode = '22023'; end if;
  if _email <> '' and (length(_email) > 200 or _email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$') then raise exception 'invalid email' using errcode = '22023'; end if;
  if _phone <> '' and _phone !~ '^\+?[0-9][0-9 ()\-]{5,22}$' then raise exception 'invalid phone' using errcode = '22023'; end if;
  if _email = '' and _phone = '' then raise exception 'contact detail required' using errcode = '22023'; end if;
  if _prov is not null and not exists (select 1 from public.provinces p where p.id = _prov) then raise exception 'invalid province' using errcode = '22023'; end if;

  _attachments := coalesce(_attachments, '{}');
  if cardinality(_attachments) > 3 or (_folder is null and cardinality(_attachments) > 0) then raise exception 'invalid attachments' using errcode = '22023'; end if;
  foreach _path in array _attachments loop
    if _path !~ ('^' || _folder || '/uploads/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|doc|docx|jpg|png)$') then
      raise exception 'invalid attachments' using errcode = '22023';
    end if;
  end loop;

  -- The same submission sent twice (double click, retry) is stored once.
  if _token is not null then
    execute format('select reference from public.%I where client_token = $1', _table) into _reference using _token;
    if _reference is not null then return _reference; end if;
  end if;

  if _form = 'contact' then
    _inquiry := coalesce(_values->>'inquiry_type', 'general');
    if _inquiry not in ('general','product','wholesale','distribution','manufacturer','equipment','other') then raise exception 'invalid inquiry type' using errcode = '22023'; end if;
    if _email = '' or length(btrim(coalesce(_values->>'subject',''))) not between 3 and 200 or length(_msg) < 10 then raise exception 'invalid answers' using errcode = '22023'; end if;
    select department into _dept from public.form_routing where form = 'contact:' || _inquiry;
    insert into public.contact_submissions (full_name, email, phone, organization, inquiry_type, subject, message, product_slug, locale, department, client_token)
    values (_name, _email, nullif(_phone, ''), nullif(btrim(coalesce(_values->>'organization','')), ''), _inquiry, btrim(_values->>'subject'), _msg,
            nullif(left(btrim(coalesce(_values->>'product_slug','')), 120), ''), _locale, _dept, _token)
    returning reference into _reference;
    return _reference;
  end if;

  select department into _dept from public.form_routing where form = _form;
  select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) into _details
  from jsonb_each(_values) e
  where e.key not in ('full_name','organization','email','phone','province','message') and btrim(e.value #>> '{}') <> '';

  if _table = 'job_applications' then
    select v.id into _vacancy from public.job_vacancies v where v.id = _ref and v.published;
    insert into public.job_applications (kind, vacancy_id, full_name, organization, email, phone, province, message, details, attachments, locale, department, client_token)
    values (_form, _vacancy, _name, nullif(btrim(coalesce(_values->>'organization','')), ''), _email, nullif(_phone, ''), _prov, nullif(_msg, ''), _details, _attachments, _locale, _dept, _token)
    returning reference into _reference;
  else
    execute format(
      'insert into public.%I (kind, full_name, organization, email, phone, province, message, details, attachments, locale, department, client_token)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) returning reference', _table)
    into _reference
    using _form, _name, nullif(btrim(coalesce(_values->>'organization','')), ''), _email, nullif(_phone, ''), _prov, nullif(_msg, ''), _details, _attachments, _locale, _dept, _token;
  end if;
  return _reference;
end $$;

revoke all on function public.submit_public_form(text, text, jsonb, text[], uuid, uuid) from public;
grant execute on function public.submit_public_form(text, text, jsonb, text[], uuid, uuid) to anon, authenticated, service_role;

create policy "Visitors add form attachments" on storage.objects for insert to anon, authenticated
with check (
  bucket_id = 'private'
  and name ~ '^(cooperation|quality|careers)/uploads/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|doc|docx|jpg|png)$'
);