# Food Safety Plan Manager

A standalone PLAN-stage management system for food safety monitoring plans. It manages the planning layer only: monitoring categories, plan definitions, form templates, generated expected schedules, calendar views, monthly planning summaries, company settings, users, and audit logs.

It also includes a Personnel Monitoring roster page for planning and maintaining food-handler/personnel monitoring assignments.

It intentionally does not implement DO, CHECK, or ACT execution workflows.

## Stack

- React + Vite
- TypeScript
- Tailwind CSS
- Supabase Auth client and Supabase SQL schema/RLS
- Recharts dashboard charts
- jsPDF monthly summary export
- Local demo persistence with `localStorage` when Supabase environment variables are not configured

## Folder Structure

```text
src/
  components/          reusable layout, cards, buttons, badges, modal, toasts
  context/             app state, auth flow, CRUD actions, audit logging
  data/                PDF-based demo seed data
  lib/                 Supabase client wrapper
  pages/               dashboard, plans, categories, templates, schedules, settings
  utils/               dates, exports, permissions, schedule generation
supabase/
  migrations/          schema, RLS policies, indexes, and seed data
```

## Environment Variables

Copy `.env.example` to `.env` and set:

```bash
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

The client also accepts the Next.js-compatible names:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Do not commit real Supabase keys.

## Run Locally

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:5173/
```

Build:

```bash
npm run build
```

## Demo Accounts

When Supabase is not configured, local demo mode accepts any seeded user with:

```text
Password: demo123
```

Seeded emails:

```text
admin@foodsafety.local
raffy@gonzalesvigan.local
catherin@gonzalesvigan.local
amanda@gonzalesvigan.local
guard@gonzalesvigan.local
maintenance@gonzalesvigan.local
foodhandlers@gonzalesvigan.local
```

## Supabase Migration

Apply the migration in:

```text
supabase/migrations/202605260001_plan_management_schema.sql
```

With Supabase CLI:

```bash
supabase db push
```

Or paste the migration into the Supabase SQL editor.

The migration creates:

- `profiles`
- `personnel_records`
- `company_settings`
- `monitoring_categories`
- `monitoring_plans`
- `monitoring_plan_fields`
- `monitoring_schedules`
- `plan_audit_logs`
- `monthly_plan_summaries`

It also includes enums, timestamps, indexes, RLS helper functions, RLS policies, and PDF-based seed data for 4K Enterprise Corporation / Gonzales Vigan Longganiza.

## Supabase Auth Setup

The SQL seed inserts demo `profiles`, but Supabase Auth users must be created in Supabase Auth separately. After creating or inviting users, connect each auth user to its profile:

```sql
update public.profiles
set auth_user_id = '<auth.users.id>'
where email = 'admin@foodsafety.local';
```

Repeat for each real user.

## How to Test

1. Sign in with a demo email and `demo123`.
2. Review dashboard cards and charts.
3. Open Monitoring Plans and filter by category/status/frequency.
4. Open Personnel Monitoring and add or edit a personnel record.
5. Create or edit a plan and verify validation messages.
6. Add/edit/reorder form template fields.
7. Generate schedules for a selected month.
8. View schedules in calendar month, week, and list views.
9. Export plans/schedules as CSV.
10. Export or print Monthly Monitoring Plan Summary.
11. Change user roles and verify navigation permissions.

## Deployment

1. Create a Supabase project.
2. Apply the migration.
3. Create Supabase Auth users and link `profiles.auth_user_id`.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your hosting provider.
5. Run `npm run build`.
6. Deploy the `dist/` folder to Vercel, Netlify, Cloudflare Pages, or another static host.

## Assumptions and Limitations

- This is only the PLAN stage of PDCA.
- Monitoring execution/submission, actual record review, non-conformance handling, and corrective action are out of scope.
- Personnel Monitoring tracks the roster and readiness status used for hygiene planning; it is not a substitute for actual daily submitted monitoring records.
- Without Supabase environment variables, the app uses local demo persistence so all buttons and workflows remain usable.
- The Supabase migration is ready for production data storage and RLS, but the current frontend demo state is local-first. A production deployment should connect CRUD operations to the Supabase tables after Auth users are linked.
- The production build passes. Vite reports a large chunk warning because charts and PDF export are bundled into the single-page app; code-splitting those pages is the next optimization.
