create extension if not exists pgcrypto;

do $$ begin
  create type public.user_role as enum ('Admin', 'Owner / Top Management', 'Production Manager', 'Supervisor', 'Staff Viewer');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.profile_status as enum ('Active', 'Inactive');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.plan_status as enum ('Draft', 'Pending Approval', 'Active', 'Inactive', 'Archived');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.risk_level as enum ('Low', 'Medium', 'High', 'Critical');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.frequency_type as enum ('Daily', 'Weekly', 'Monthly', 'Specific Days', 'Multiple Times Per Day', 'Custom');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.field_type as enum ('Text', 'Number', 'Date', 'Time', 'Temperature', 'Select', 'Multi-select', 'Checkbox', 'Long text / remarks', 'File upload placeholder');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.schedule_status as enum ('Upcoming', 'Due Today', 'Overdue', 'Cancelled', 'Completed Placeholder');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.summary_status as enum ('Draft', 'Prepared', 'Reviewed', 'Approved');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.personnel_monitoring_status as enum ('Compliant', 'Needs Attention', 'Restricted', 'Pending Check');
exception when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  full_name text not null,
  email text not null unique,
  role public.user_role not null default 'Staff Viewer',
  position text not null default '',
  department text not null default '',
  status public.profile_status not null default 'Active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.company_settings (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  business_name text not null,
  address text not null,
  tin text not null,
  logo_url text,
  document_code_prefix text not null default 'MRS',
  default_prepared_by text not null default '',
  default_reviewed_by text not null default '',
  default_approved_by text not null default '',
  product_lines text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.personnel_records (
  id uuid primary key default gen_random_uuid(),
  personnel_code text not null unique,
  full_name text not null,
  position text not null default '',
  department text not null default '',
  product_line text not null default '',
  employment_status public.profile_status not null default 'Active',
  monitoring_status public.personnel_monitoring_status not null default 'Pending Check',
  last_check_date date,
  next_check_date date,
  assigned_checker_id uuid references public.profiles(id) on delete set null,
  verifier_id uuid references public.profiles(id) on delete set null,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.monitoring_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null default '',
  default_frequency_type public.frequency_type not null,
  default_frequency_details text not null default '',
  default_assigned_role text not null default '',
  default_verifier_role text not null default '',
  default_required_standard text not null default '',
  default_template jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.monitoring_plans (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.monitoring_categories(id) on delete restrict,
  title text not null,
  description text not null default '',
  product_line text not null,
  location text not null default '',
  equipment text,
  department text,
  assigned_personnel_id uuid references public.profiles(id) on delete set null,
  assigned_role text not null default '',
  verifier_id uuid references public.profiles(id) on delete set null,
  approver_id uuid references public.profiles(id) on delete set null,
  frequency_type public.frequency_type not null,
  frequency_details text not null default '',
  due_times text[] not null default '{}',
  days_of_week int[] not null default '{}',
  day_of_month int check (day_of_month is null or day_of_month between 1 and 31),
  start_date date not null,
  end_date date check (end_date is null or end_date >= start_date),
  required_standard text not null,
  acceptance_criteria text not null default '',
  instructions text not null default '',
  risk_level public.risk_level not null default 'Medium',
  status public.plan_status not null default 'Draft',
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.monitoring_plan_fields (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.monitoring_plans(id) on delete cascade,
  field_label text not null,
  field_type public.field_type not null,
  is_required boolean not null default true,
  placeholder text not null default '',
  help_text text not null default '',
  options text[] not null default '{}',
  validation_rules jsonb not null default '{}'::jsonb,
  sort_order int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.monitoring_schedules (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.monitoring_plans(id) on delete cascade,
  category_id uuid not null references public.monitoring_categories(id) on delete restrict,
  due_date date not null,
  due_time time,
  assigned_personnel_id uuid references public.profiles(id) on delete set null,
  verifier_id uuid references public.profiles(id) on delete set null,
  status public.schedule_status not null default 'Upcoming',
  generated_by uuid references public.profiles(id) on delete set null,
  generated_for_month int not null check (generated_for_month between 1 and 12),
  generated_for_year int not null check (generated_for_year between 2000 and 2100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (plan_id, due_date, due_time, generated_for_month, generated_for_year)
);

create table if not exists public.plan_audit_logs (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid references public.monitoring_plans(id) on delete set null,
  action text not null,
  description text not null default '',
  performed_by uuid references public.profiles(id) on delete set null,
  old_value jsonb,
  new_value jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.monthly_plan_summaries (
  id uuid primary key default gen_random_uuid(),
  month int not null check (month between 1 and 12),
  year int not null check (year between 2000 and 2100),
  period_start date not null,
  period_end date not null check (period_end >= period_start),
  total_plans int not null default 0,
  total_schedules int not null default 0,
  prepared_by uuid references public.profiles(id) on delete set null,
  reviewed_by uuid references public.profiles(id) on delete set null,
  approved_by uuid references public.profiles(id) on delete set null,
  status public.summary_status not null default 'Draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (month, year)
);

create index if not exists profiles_auth_user_idx on public.profiles(auth_user_id);
create index if not exists profiles_role_status_idx on public.profiles(role, status);
create index if not exists personnel_records_status_idx on public.personnel_records(employment_status, monitoring_status);
create index if not exists personnel_records_department_idx on public.personnel_records(department);
create index if not exists personnel_records_checker_idx on public.personnel_records(assigned_checker_id);
create index if not exists personnel_records_verifier_idx on public.personnel_records(verifier_id);
create index if not exists monitoring_plans_category_idx on public.monitoring_plans(category_id);
create index if not exists monitoring_plans_status_idx on public.monitoring_plans(status);
create index if not exists monitoring_plans_assigned_idx on public.monitoring_plans(assigned_personnel_id);
create index if not exists monitoring_plans_verifier_idx on public.monitoring_plans(verifier_id);
create index if not exists monitoring_plans_frequency_idx on public.monitoring_plans(frequency_type);
create index if not exists monitoring_schedules_due_idx on public.monitoring_schedules(due_date, due_time);
create index if not exists monitoring_schedules_month_idx on public.monitoring_schedules(generated_for_year, generated_for_month);
create index if not exists monitoring_schedules_assigned_idx on public.monitoring_schedules(assigned_personnel_id);
create index if not exists monitoring_schedules_verifier_idx on public.monitoring_schedules(verifier_id);
create index if not exists monitoring_plan_fields_plan_order_idx on public.monitoring_plan_fields(plan_id, sort_order);
create index if not exists plan_audit_logs_plan_idx on public.plan_audit_logs(plan_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists company_settings_updated_at on public.company_settings;
create trigger company_settings_updated_at before update on public.company_settings for each row execute function public.set_updated_at();
drop trigger if exists personnel_records_updated_at on public.personnel_records;
create trigger personnel_records_updated_at before update on public.personnel_records for each row execute function public.set_updated_at();
drop trigger if exists monitoring_categories_updated_at on public.monitoring_categories;
create trigger monitoring_categories_updated_at before update on public.monitoring_categories for each row execute function public.set_updated_at();
drop trigger if exists monitoring_plans_updated_at on public.monitoring_plans;
create trigger monitoring_plans_updated_at before update on public.monitoring_plans for each row execute function public.set_updated_at();
drop trigger if exists monitoring_plan_fields_updated_at on public.monitoring_plan_fields;
create trigger monitoring_plan_fields_updated_at before update on public.monitoring_plan_fields for each row execute function public.set_updated_at();
drop trigger if exists monitoring_schedules_updated_at on public.monitoring_schedules;
create trigger monitoring_schedules_updated_at before update on public.monitoring_schedules for each row execute function public.set_updated_at();
drop trigger if exists monthly_plan_summaries_updated_at on public.monthly_plan_summaries;
create trigger monthly_plan_summaries_updated_at before update on public.monthly_plan_summaries for each row execute function public.set_updated_at();

create or replace function public.current_profile_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.profiles where auth_user_id = auth.uid() and status = 'Active' limit 1;
$$;

create or replace function public.current_profile_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role::text from public.profiles where auth_user_id = auth.uid() and status = 'Active' limit 1;
$$;

create or replace function public.has_role(allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_profile_role() = any(allowed_roles), false);
$$;

alter table public.profiles enable row level security;
alter table public.company_settings enable row level security;
alter table public.personnel_records enable row level security;
alter table public.monitoring_categories enable row level security;
alter table public.monitoring_plans enable row level security;
alter table public.monitoring_plan_fields enable row level security;
alter table public.monitoring_schedules enable row level security;
alter table public.plan_audit_logs enable row level security;
alter table public.monthly_plan_summaries enable row level security;

drop policy if exists "profiles_select_by_role" on public.profiles;
create policy "profiles_select_by_role" on public.profiles
for select using (
  auth.uid() = auth_user_id or public.has_role(array['Admin','Owner / Top Management','Production Manager'])
);

drop policy if exists "profiles_admin_manage" on public.profiles;
create policy "profiles_admin_manage" on public.profiles
for all using (public.has_role(array['Admin'])) with check (public.has_role(array['Admin']));

drop policy if exists "company_select_authenticated" on public.company_settings;
create policy "company_select_authenticated" on public.company_settings
for select using (auth.role() = 'authenticated');

drop policy if exists "company_admin_owner_update" on public.company_settings;
create policy "company_admin_owner_update" on public.company_settings
for all using (public.has_role(array['Admin','Owner / Top Management'])) with check (public.has_role(array['Admin','Owner / Top Management']));

drop policy if exists "personnel_select_role_scope" on public.personnel_records;
create policy "personnel_select_role_scope" on public.personnel_records
for select using (
  public.has_role(array['Admin','Owner / Top Management','Production Manager','Supervisor'])
  or assigned_checker_id = public.current_profile_id()
  or verifier_id = public.current_profile_id()
);

drop policy if exists "personnel_manage_managers" on public.personnel_records;
create policy "personnel_manage_managers" on public.personnel_records
for all using (public.has_role(array['Admin','Owner / Top Management','Production Manager']))
with check (public.has_role(array['Admin','Owner / Top Management','Production Manager']));

drop policy if exists "categories_select_authenticated" on public.monitoring_categories;
create policy "categories_select_authenticated" on public.monitoring_categories
for select using (auth.role() = 'authenticated');

drop policy if exists "categories_admin_manage" on public.monitoring_categories;
create policy "categories_admin_manage" on public.monitoring_categories
for all using (public.has_role(array['Admin'])) with check (public.has_role(array['Admin']));

drop policy if exists "plans_select_role_scope" on public.monitoring_plans;
create policy "plans_select_role_scope" on public.monitoring_plans
for select using (
  public.has_role(array['Admin','Owner / Top Management','Production Manager'])
  or verifier_id = public.current_profile_id()
  or assigned_personnel_id = public.current_profile_id()
);

drop policy if exists "plans_insert_managers" on public.monitoring_plans;
create policy "plans_insert_managers" on public.monitoring_plans
for insert with check (public.has_role(array['Admin','Owner / Top Management','Production Manager']));

drop policy if exists "plans_update_managers" on public.monitoring_plans;
create policy "plans_update_managers" on public.monitoring_plans
for update using (public.has_role(array['Admin','Owner / Top Management','Production Manager']))
with check (public.has_role(array['Admin','Owner / Top Management','Production Manager']));

drop policy if exists "plans_delete_admin" on public.monitoring_plans;
create policy "plans_delete_admin" on public.monitoring_plans
for delete using (public.has_role(array['Admin']));

drop policy if exists "fields_select_by_plan_scope" on public.monitoring_plan_fields;
create policy "fields_select_by_plan_scope" on public.monitoring_plan_fields
for select using (
  exists (
    select 1 from public.monitoring_plans p
    where p.id = plan_id
    and (
      public.has_role(array['Admin','Owner / Top Management','Production Manager'])
      or p.verifier_id = public.current_profile_id()
      or p.assigned_personnel_id = public.current_profile_id()
    )
  )
);

drop policy if exists "fields_manage_plan_editors" on public.monitoring_plan_fields;
create policy "fields_manage_plan_editors" on public.monitoring_plan_fields
for all using (public.has_role(array['Admin','Owner / Top Management','Production Manager']))
with check (public.has_role(array['Admin','Owner / Top Management','Production Manager']));

drop policy if exists "schedules_select_role_scope" on public.monitoring_schedules;
create policy "schedules_select_role_scope" on public.monitoring_schedules
for select using (
  public.has_role(array['Admin','Owner / Top Management','Production Manager'])
  or verifier_id = public.current_profile_id()
  or assigned_personnel_id = public.current_profile_id()
);

drop policy if exists "schedules_manage_plan_editors" on public.monitoring_schedules;
create policy "schedules_manage_plan_editors" on public.monitoring_schedules
for all using (public.has_role(array['Admin','Owner / Top Management','Production Manager']))
with check (public.has_role(array['Admin','Owner / Top Management','Production Manager']));

drop policy if exists "audit_select_managers" on public.plan_audit_logs;
create policy "audit_select_managers" on public.plan_audit_logs
for select using (public.has_role(array['Admin','Owner / Top Management','Production Manager']));

drop policy if exists "audit_insert_authenticated" on public.plan_audit_logs;
create policy "audit_insert_authenticated" on public.plan_audit_logs
for insert with check (auth.role() = 'authenticated');

drop policy if exists "summaries_select_managers" on public.monthly_plan_summaries;
create policy "summaries_select_managers" on public.monthly_plan_summaries
for select using (public.has_role(array['Admin','Owner / Top Management','Production Manager']));

drop policy if exists "summaries_manage_managers" on public.monthly_plan_summaries;
create policy "summaries_manage_managers" on public.monthly_plan_summaries
for all using (public.has_role(array['Admin','Owner / Top Management','Production Manager']))
with check (public.has_role(array['Admin','Owner / Top Management','Production Manager']));

insert into public.profiles (id, full_name, email, role, position, department, status) values
  ('00000000-0000-0000-0000-000000000001', 'System Administrator', 'admin@foodsafety.local', 'Admin', 'System Administrator', 'Administration', 'Active'),
  ('00000000-0000-0000-0000-000000000002', 'Raffy Gonzales', 'raffy@gonzalesvigan.local', 'Owner / Top Management', 'President / General Manager', 'Top Management', 'Active'),
  ('00000000-0000-0000-0000-000000000003', 'Catherin A. Alviar', 'catherin@gonzalesvigan.local', 'Production Manager', 'Food Safety Compliance Officer', 'Production', 'Active'),
  ('00000000-0000-0000-0000-000000000004', 'Amanda Gonzales', 'amanda@gonzalesvigan.local', 'Supervisor', 'Receiving Officer', 'Receiving', 'Active'),
  ('00000000-0000-0000-0000-000000000005', 'Guard on Duty', 'guard@gonzalesvigan.local', 'Staff Viewer', 'Security Guard', 'Personnel Entry', 'Active'),
  ('00000000-0000-0000-0000-000000000006', 'Preventive Maintenance Officer', 'maintenance@gonzalesvigan.local', 'Staff Viewer', 'Maintenance Officer', 'Maintenance', 'Active'),
  ('00000000-0000-0000-0000-000000000007', 'Food Handlers FH1-FH8', 'foodhandlers@gonzalesvigan.local', 'Staff Viewer', 'Production Food Handlers', 'Production', 'Active')
on conflict (id) do nothing;

insert into public.company_settings (
  id, company_name, business_name, address, tin, document_code_prefix,
  default_prepared_by, default_reviewed_by, default_approved_by, product_lines
) values (
  '10000000-0000-0000-0000-000000000001',
  '4K Enterprise Corporation',
  'Gonzales Vigan Longganiza',
  'Capangpangan, Vigan City, Ilocos Sur',
  '645-556-237',
  'MRS',
  'Catherin A. Alviar',
  'Catherin A. Alviar',
  'Raffy Gonzales',
  array['Longganisa','Bagnet','Longganisa & Bagnet']
) on conflict (id) do nothing;

insert into public.personnel_records (
  id, personnel_code, full_name, position, department, product_line, employment_status,
  monitoring_status, last_check_date, next_check_date, assigned_checker_id, verifier_id, notes
) values
  ('15000000-0000-0000-0000-000000000001','FH1','Food Handler 1','Production Food Handler','Production','Longganisa & Bagnet','Active','Compliant','2026-05-26','2026-05-27','00000000-0000-0000-0000-000000000005','00000000-0000-0000-0000-000000000002','Included in daily personnel hygiene monitoring during time-in.'),
  ('15000000-0000-0000-0000-000000000002','FH2','Food Handler 2','Production Food Handler','Production','Longganisa & Bagnet','Active','Compliant','2026-05-26','2026-05-27','00000000-0000-0000-0000-000000000005','00000000-0000-0000-0000-000000000002','No hygiene exception noted in current planning roster.'),
  ('15000000-0000-0000-0000-000000000003','FH3','Food Handler 3','Production Food Handler','Production','Longganisa & Bagnet','Active','Pending Check',null,'2026-05-27','00000000-0000-0000-0000-000000000005','00000000-0000-0000-0000-000000000002','Pending next daily time-in hygiene check.'),
  ('15000000-0000-0000-0000-000000000004','FH4','Food Handler 4','Production Food Handler','Production','Longganisa & Bagnet','Active','Compliant','2026-05-26','2026-05-27','00000000-0000-0000-0000-000000000005','00000000-0000-0000-0000-000000000002','Assigned to daily hygiene monitoring roster.'),
  ('15000000-0000-0000-0000-000000000005','FH5','Food Handler 5','Production Food Handler','Production','Longganisa & Bagnet','Active','Needs Attention','2026-05-26','2026-05-27','00000000-0000-0000-0000-000000000005','00000000-0000-0000-0000-000000000002','Follow-up reminder: verify PPE completeness before production entry.'),
  ('15000000-0000-0000-0000-000000000006','FH6','Food Handler 6','Production Food Handler','Production','Longganisa & Bagnet','Active','Compliant','2026-05-26','2026-05-27','00000000-0000-0000-0000-000000000005','00000000-0000-0000-0000-000000000002','No issue noted.'),
  ('15000000-0000-0000-0000-000000000007','FH7','Food Handler 7','Production Food Handler','Production','Longganisa & Bagnet','Active','Compliant','2026-05-26','2026-05-27','00000000-0000-0000-0000-000000000005','00000000-0000-0000-0000-000000000002','No issue noted.'),
  ('15000000-0000-0000-0000-000000000008','FH8','Food Handler 8','Production Food Handler','Production','Longganisa & Bagnet','Active','Compliant','2026-05-26','2026-05-27','00000000-0000-0000-0000-000000000005','00000000-0000-0000-0000-000000000002','No issue noted.')
on conflict (id) do nothing;

insert into public.monitoring_categories (
  id, name, description, default_frequency_type, default_frequency_details,
  default_assigned_role, default_verifier_role, default_required_standard, default_template
) values
  ('20000000-0000-0000-0000-000000000001', 'Preventive Maintenance Record', 'Routine equipment inspection, lubrication, calibration checks, sanitation checks, and maintenance readiness.', 'Weekly', 'Every Sunday afternoon', 'Preventive Maintenance Officer', 'General Manager', 'Equipment must remain functional and in good condition.', '[{"field_label":"Date","field_type":"Date","is_required":true},{"field_label":"Equipment Serviced","field_type":"Long text / remarks","is_required":true},{"field_label":"Activity Done","field_type":"Long text / remarks","is_required":true},{"field_label":"Remarks","field_type":"Long text / remarks","is_required":false}]'::jsonb),
  ('20000000-0000-0000-0000-000000000002', 'Daily Temperature Monitoring Record', 'Raw material freezer temperature checks at fixed times during the day.', 'Multiple Times Per Day', '6:00 AM, 12:00 PM, 6:00 PM', 'Assigned Temperature Monitor', 'General Manager', 'Freezer temperature must remain at -18C or below.', '[{"field_label":"Date","field_type":"Date","is_required":true},{"field_label":"Location","field_type":"Text","is_required":true},{"field_label":"6:00 AM Temperature","field_type":"Temperature","is_required":true},{"field_label":"12:00 PM Temperature","field_type":"Temperature","is_required":true},{"field_label":"6:00 PM Temperature","field_type":"Temperature","is_required":true},{"field_label":"Remarks","field_type":"Long text / remarks","is_required":false}]'::jsonb),
  ('20000000-0000-0000-0000-000000000003', 'Receiving of Raw Materials', 'Receiving checks on frozen meat and other raw materials before acceptance.', 'Weekly', 'Every Saturday at 7:00 AM', 'Receiving Officer', 'General Manager', 'Raw materials must pass sensory and temperature checks.', '[{"field_label":"Date","field_type":"Date","is_required":true},{"field_label":"Product Received","field_type":"Text","is_required":true},{"field_label":"Specification","field_type":"Long text / remarks","is_required":true},{"field_label":"Quantity","field_type":"Number","is_required":true},{"field_label":"Sampling Result","field_type":"Select","is_required":true,"options":["Passed","Conditional","Failed"]},{"field_label":"Remarks","field_type":"Long text / remarks","is_required":false}]'::jsonb),
  ('20000000-0000-0000-0000-000000000004', 'Manufacturing Operations Monitoring', 'GMP, process-flow, and worker practice monitoring during production operations.', 'Daily', 'Daily, Monday to Saturday, random spot check', 'Production Manager', 'General Manager', 'Workers must follow GMP and approved process flow.', '[{"field_label":"Date","field_type":"Date","is_required":true},{"field_label":"Product Processed","field_type":"Text","is_required":true},{"field_label":"Time of Inspection","field_type":"Time","is_required":true},{"field_label":"Observations","field_type":"Long text / remarks","is_required":true},{"field_label":"Corrective Action, if any","field_type":"Long text / remarks","is_required":false},{"field_label":"Remarks","field_type":"Long text / remarks","is_required":false}]'::jsonb),
  ('20000000-0000-0000-0000-000000000005', 'Personnel Hygiene Monitoring', 'Food handler hygiene, PPE, and illness screening during time-in.', 'Daily', 'Daily during time-in', 'Guard on Duty', 'General Manager', 'Personnel must comply with hygiene, PPE, and illness checks.', '[{"field_label":"Date","field_type":"Date","is_required":true},{"field_label":"Personnel / Food Handler ID","field_type":"Text","is_required":true},{"field_label":"Uniform Compliance","field_type":"Checkbox","is_required":true},{"field_label":"Nails Compliance","field_type":"Checkbox","is_required":true},{"field_label":"Hairnet Compliance","field_type":"Checkbox","is_required":true},{"field_label":"PPE Compliance","field_type":"Checkbox","is_required":true},{"field_label":"Temperature / Illness Check","field_type":"Select","is_required":true,"options":["Fit to work","For observation","Not fit to work"]},{"field_label":"Remarks","field_type":"Long text / remarks","is_required":false}]'::jsonb),
  ('20000000-0000-0000-0000-000000000006', 'Cleaning and Sanitation Record', 'Daily post-production cleaning and weekly general cleaning.', 'Custom', 'Daily after production, 4:00 PM onwards; General cleaning every Saturday afternoon', 'Food Handlers', 'General Manager', 'Production area, equipment, utensils, floors, vats, and tables must be properly cleaned.', '[{"field_label":"Date","field_type":"Date","is_required":true},{"field_label":"Type of Cleaning","field_type":"Select","is_required":true,"options":["Daily Cleaning","General Cleaning"]},{"field_label":"Area Covered","field_type":"Long text / remarks","is_required":true},{"field_label":"Cleaning Agents Used","field_type":"Text","is_required":true},{"field_label":"Remarks","field_type":"Long text / remarks","is_required":false}]'::jsonb)
on conflict (id) do nothing;

insert into public.monitoring_plans (
  id, category_id, title, description, product_line, location, equipment, department,
  assigned_personnel_id, assigned_role, verifier_id, approver_id, frequency_type,
  frequency_details, due_times, days_of_week, start_date, required_standard,
  acceptance_criteria, instructions, risk_level, status, created_by, approved_by, approved_at
) values
  ('30000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','Weekly Preventive Maintenance for Production Equipment','Maintain processing and freezer equipment for reliable food safety operations.','Longganisa & Bagnet','Production and cold storage areas','Meat slicer, meat grinder, meat mixer, meat stuffer, impulse sealer, walk-in freezer, 3 chest freezers, 3 cooking vats','Maintenance','00000000-0000-0000-0000-000000000006','Preventive Maintenance Officer','00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000002','Weekly','Every Sunday afternoon',array['13:00'],array[0],'2025-10-01','Equipment must remain functional and in good condition.','No equipment safety issue; critical equipment remains operational.','Inspect motors, blades, belts, wiring, lubrication status, freezer condition, and sanitation readiness.','High','Active','00000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000002',now()),
  ('30000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000002','Walk-in Freezer Raw Materials Temperature Monitoring','Define daily freezer temperature checks.','Longganisa & Bagnet','Walk-in Freezer for Raw Materials','Walk-in freezer','Cold Storage','00000000-0000-0000-0000-000000000002','Temperature Monitor','00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000002','Multiple Times Per Day','6:00 AM, 12:00 PM, 6:00 PM',array['06:00','12:00','18:00'],array[]::int[],'2025-10-01','Freezer temperature must remain at -18C or below.','Temperature readings remain at or below -18C.','Record readings at all required times and note any variance.','Critical','Active','00000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000002',now()),
  ('30000000-0000-0000-0000-000000000003','20000000-0000-0000-0000-000000000003','Saturday Receiving Plan for Imported Frozen Meat','Plan receiving inspection for frozen pork cuts and other raw materials.','Longganisa & Bagnet','Receiving Area',null,'Receiving','00000000-0000-0000-0000-000000000004','Receiving Officer','00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000002','Weekly','Every Saturday at 7:00 AM',array['07:00'],array[6],'2025-10-01','Raw materials must pass sensory and temperature checks.','Specification, quantity, sensory condition, and temperature pass criteria.','Check product specification, quantity, sensory result, and receiving temperature.','High','Active','00000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000002',now()),
  ('30000000-0000-0000-0000-000000000004','20000000-0000-0000-0000-000000000004','Daily Manufacturing Operations GMP Monitoring','Plan random spot checks for GMP compliance and process flow adherence.','Longganisa & Bagnet','Production Area',null,'Production','00000000-0000-0000-0000-000000000003','Production Manager','00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000002','Daily','Daily, Monday to Saturday, random spot check',array['10:00'],array[1,2,3,4,5,6],'2025-10-01','Workers must follow GMP and approved process flow.','Workers wear hairnets, gloves, and clean aprons; process flow is followed.','Perform random daily spot checks and document compliance.','High','Active','00000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000002',now()),
  ('30000000-0000-0000-0000-000000000005','20000000-0000-0000-0000-000000000005','Daily Personnel Hygiene and Fit-to-Work Monitoring','Plan time-in screening for hygiene, PPE, temperature, cough, and illness checks.','Longganisa & Bagnet','Personnel Entry Area',null,'Personnel Entry','00000000-0000-0000-0000-000000000005','Guard on Duty','00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000002','Daily','Daily during time-in',array['06:30'],array[]::int[],'2025-10-01','Personnel must comply with hygiene, PPE, and illness checks.','All food handlers are compliant and fit to work before entering production.','Check FH1-FH8 for uniform, nails, hairnet, PPE, temperature, cough, and illness.','Critical','Active','00000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000002',now()),
  ('30000000-0000-0000-0000-000000000006','20000000-0000-0000-0000-000000000006','Cleaning and Sanitation Planning for Production Areas','Plan daily cleaning after production and Saturday general cleaning.','Longganisa & Bagnet','Production area and full facility','Equipment, utensils, floors, vats, tables, freezers, walls, drainage, ceilings','Production','00000000-0000-0000-0000-000000000007','Food Handlers FH1-FH8','00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000002','Custom','Daily after production, 4:00 PM onwards; General cleaning every Saturday afternoon',array['16:00','13:00'],array[]::int[],'2025-10-01','Production area, equipment, utensils, floors, vats, and tables must be properly cleaned.','Daily cleaning completed after production; general cleaning passes visual inspection.','Use approved detergent, chlorine solution, chlorinated water, or degreaser.','Critical','Active','00000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000002',now())
on conflict (id) do nothing;

insert into public.monitoring_plan_fields (
  plan_id, field_label, field_type, is_required, placeholder, help_text, options, validation_rules, sort_order
)
select
  p.id,
  field.value ->> 'field_label',
  (field.value ->> 'field_type')::public.field_type,
  coalesce((field.value ->> 'is_required')::boolean, true),
  coalesce(field.value ->> 'placeholder', ''),
  coalesce(field.value ->> 'help_text', ''),
  coalesce(array(select jsonb_array_elements_text(field.value -> 'options')), array[]::text[]),
  coalesce(field.value -> 'validation_rules', '{}'::jsonb),
  field.ordinality::int
from public.monitoring_plans p
join public.monitoring_categories c on c.id = p.category_id
cross join lateral jsonb_array_elements(c.default_template) with ordinality as field(value, ordinality)
where not exists (
  select 1 from public.monitoring_plan_fields existing
  where existing.plan_id = p.id
);

insert into public.plan_audit_logs (action, description, performed_by)
values ('Seeded system', 'Created demo PLAN records based on the Monitoring Records Summary PDF.', '00000000-0000-0000-0000-000000000001')
on conflict do nothing;
