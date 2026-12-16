-- Unfilled organization posts, sample partners, and one sample document.
-- Names, logos, licence numbers and real relationships are intentionally absent.
-- Administrators replace or delete these rows from the panel.

do $$
declare
  vice uuid;
  sales uuid;
begin
  select id into vice from public.staff_members
  where level = 'vice_chairman' and published
  order by sort_order
  limit 1;

  if vice is null then
    return;
  end if;

  if not exists (select 1 from public.staff_members where job_title->>'en' = 'General Sales Manager') then
    insert into public.staff_members (name, job_title, level, status, published, sort_order, parent_id)
    values ('{}', '{"en":"General Sales Manager","fa":"مدیر عمومی فروش","ps":"د پلور عمومي مدیر"}', 'department_manager', 'listed', true, 10, vice)
    returning id into sales;
  else
    select id into sales from public.staff_members where job_title->>'en' = 'General Sales Manager' limit 1;
  end if;

  if not exists (select 1 from public.staff_members where job_title->>'en' = 'Market Development Manager') then
    insert into public.staff_members (name, job_title, level, status, published, sort_order, parent_id)
    values ('{}', '{"en":"Market Development Manager","fa":"مدیر توسعه بازار","ps":"د بازار د پراختیا مدیر"}', 'department_manager', 'listed', true, 11, vice);
  end if;

  if sales is not null and not exists (select 1 from public.staff_members where job_title->>'en' = 'Zone Managers') then
    insert into public.staff_members (name, job_title, level, status, published, sort_order, parent_id)
    values ('{}', '{"en":"Zone Managers","fa":"مدیران حوزه","ps":"د حوزو مدیران"}', 'zone_manager', 'listed', true, 12, sales);
  end if;

  if not exists (select 1 from public.staff_members where job_title->>'en' = 'Medical and Scientific Relations Officer') then
    insert into public.staff_members (name, job_title, level, status, published, sort_order, parent_id)
    values ('{}', '{"en":"Medical and Scientific Relations Officer","fa":"مسئول روابط طبی و علمی","ps":"د طبي او علمي اړیکو مسئول"}', 'officer', 'listed', true, 13, vice);
  end if;

  if not exists (select 1 from public.staff_members where job_title->>'en' = 'Finance Department Officer') then
    insert into public.staff_members (name, job_title, level, status, published, sort_order, parent_id)
    values ('{}', '{"en":"Finance Department Officer","fa":"مسئول بخش مالی","ps":"د مالي څانګې مسئول"}', 'officer', 'listed', true, 14, vice);
  end if;

  if not exists (select 1 from public.staff_members where job_title->>'en' = 'Administrative Department Officer') then
    insert into public.staff_members (name, job_title, level, status, published, sort_order, parent_id)
    values ('{}', '{"en":"Administrative Department Officer","fa":"مسئول بخش اداری","ps":"د اداري څانګې مسئول"}', 'officer', 'listed', true, 15, vice);
  end if;

  if not exists (select 1 from public.staff_members where job_title->>'en' = 'Warehouse Officer / Warehouse Manager') then
    insert into public.staff_members (name, job_title, level, status, published, sort_order, parent_id)
    values ('{}', '{"en":"Warehouse Officer / Warehouse Manager","fa":"مسئول و مدیر گدام","ps":"د ګدام مسئول او مدیر"}', 'officer', 'listed', true, 16, vice);
  end if;

  if not exists (select 1 from public.staff_members where job_title->>'en' = 'Logistics Officer / Logistics Manager') then
    insert into public.staff_members (name, job_title, level, status, published, sort_order, parent_id)
    values ('{}', '{"en":"Logistics Officer / Logistics Manager","fa":"مسئول و مدیر لجستیک","ps":"د لوجستیک مسئول او مدیر"}', 'officer', 'listed', true, 17, vice);
  end if;
  update public.staff_members as member
  set parent_id = case member.job_title->>'en'
    when 'Zone Managers' then sales
    else vice
  end
  where member.status = 'listed'
    and member.job_title->>'en' in (
      'General Sales Manager',
      'Market Development Manager',
      'Zone Managers',
      'Medical and Scientific Relations Officer',
      'Finance Department Officer',
      'Administrative Department Officer',
      'Warehouse Officer / Warehouse Manager',
      'Logistics Officer / Logistics Manager'
    )
    and member.id is distinct from vice;
end $$;

insert into public.clients (name, category, description, country, partnership_type, is_sample, published, sort_order)
select v.name::jsonb, v.category, v.description::jsonb, null, 'Sample — replace before publication', true, true, v.sort_order
from (values
  (1, 'manufacturer', '{"en":"Demonstration Manufacturer","fa":"تولیدکننده نمونه","ps":"نمونه‌یي تولیدوونکی"}', '{"en":"Layout sample for a manufacturer profile. Not a partner of Afghan Tolo.","fa":"نمونه چیدمان پروفایل تولیدکننده. شریک افغان طلوع نیست.","ps":"د تولیدوونکي د پروفایل بڼه. د افغان طلوع شریک نه دی."}'),
  (2, 'supplier', '{"en":"Demonstration Supplier","fa":"عرضه‌کننده نمونه","ps":"نمونه‌یي عرضه کوونکی"}', '{"en":"Layout sample for an international supplier. Not a supplier to Afghan Tolo.","fa":"نمونه چیدمان عرضه‌کننده بین‌المللی. عرضه‌کننده افغان طلوع نیست.","ps":"د نړیوال عرضه کوونکي بڼه. د افغان طلوع عرضه کوونکی نه دی."}'),
  (3, 'hospital', '{"en":"Demonstration Hospital","fa":"شفاخانه نمونه","ps":"نمونه‌یي روغتون"}', '{"en":"Layout sample for a hospital profile. Not a customer of Afghan Tolo.","fa":"نمونه چیدمان پروفایل شفاخانه. مشتری افغان طلوع نیست.","ps":"د روغتون د پروفایل بڼه. د افغان طلوع پېرودونکی نه دی."}'),
  (4, 'pharmacy', '{"en":"Demonstration Pharmacy","fa":"دواخانه نمونه","ps":"نمونه‌یي درملتون"}', '{"en":"Layout sample for a pharmacy profile. Not a customer of Afghan Tolo.","fa":"نمونه چیدمان پروفایل دواخانه. مشتری افغان طلوع نیست.","ps":"د درملتون د پروفایل بڼه. د افغان طلوع پېرودونکی نه دی."}')
) as v(sort_order, category, name, description)
where not exists (select 1 from public.clients where is_sample);

insert into public.company_documents (title, category, description, language, verified, is_sample, published, sort_order)
select
  '{"en":"Sample document","fa":"سند نمونه","ps":"نمونه‌یي سند"}'::jsonb,
  'other',
  '{"en":"Demonstration only. This is not an official company document, licence or certificate.","fa":"صرف برای نمایش. این سند رسمی، جواز یا تصدیق‌نامه شرکت نیست.","ps":"یوازې د ښودنې لپاره. دا د شرکت رسمي سند، جواز یا تصدیق لیک نه دی."}'::jsonb,
  'en',
  false,
  true,
  true,
  0
where not exists (select 1 from public.company_documents where is_sample);
