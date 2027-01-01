-- ISHARA | إشارة — Open Evidence Lab & Living Dossiers Schema (Supabase / PostgreSQL)
-- Run in Supabase SQL Editor or via `supabase_mcp` apply_migration.

create extension if not exists "pgcrypto";

-- 1. Traffic & Road Signs Journalistic Taxonomy (منظومة إشارات المرور الصحفية)
create table if not exists public.traffic_signs (
  code text primary key,                -- e.g. 'RED-STOP', 'AMBER-CHECK', 'GREEN-GO', 'TURN-RIGHT', 'TURN-LEFT', 'NO-ENTRY', 'DETOUR', 'DEAD-END', 'SHARP-CURVE', 'SPEED-BUMP', 'SPEED-LIMIT', 'WORK-ZONE'
  legacy_sig_code text,                 -- e.g. 'SIG-01' .. 'SIG-10'
  name_ar text not null,
  name_en text not null,
  category text not null check (category in ('traffic_light', 'regulatory', 'warning', 'directional')),
  color_hex text not null,              -- '#D62828', '#E9C46A', '#1E7E34', '#0F0F0F'
  meaning_ar text not null,
  meaning_en text not null,
  editorial_rule_ar text not null,
  editorial_rule_en text not null,
  example_headline_ar text,
  example_headline_en text,
  sort_order int default 0
);

-- 2. Living Dossiers (الملفات الحية المفتوحة)
create table if not exists public.dossiers (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,            -- e.g. 'sig-09-national-tv'
  sign_code text references public.traffic_signs(code),
  legacy_sig_code text,
  title_ar text not null,
  title_en text not null,
  hook_ar text not null,
  hook_en text not null,
  summary_ar text,
  summary_en text,
  status text not null default 'draft' check (status in ('draft', 'open_verification', 'published', 'updated')),
  version text not null default '1.0',
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 3. Open Evidence Items (غرفة الأدلة والمصادر المفتوحة)
create table if not exists public.evidence_items (
  id uuid primary key default gen_random_uuid(),
  evidence_code text unique not null,   -- e.g. 'EV-001'
  dossier_id uuid references public.dossiers(id) on delete set null,
  dossier_label text not null,
  sign_code text references public.traffic_signs(code),
  evidence_type text not null check (evidence_type in ('document', 'statistic', 'testimony', 'legal', 'osint', 'satellite')),
  claim_ar text not null,
  claim_en text,
  primary_source text not null,
  source_url text,
  archive_url text,                     -- Archive.today / Wayback / local hash
  captured_at date not null default current_date,
  verification_status text not null default 'pending' check (verification_status in ('verified', 'pending', 'estimate', 'disputed', 'retracted')),
  official_figure text,                 -- للتضارب الإحصائي
  independent_figure text,
  field_figure text,
  discrepancy_note_ar text,
  discrepancy_note_en text,
  editor_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Public Changelog & Right of Reply (سجل التصحيحات وحق الرد)
create table if not exists public.changelog_entries (
  id uuid primary key default gen_random_uuid(),
  dossier_id uuid references public.dossiers(id) on delete set null,
  entry_date date not null default current_date,
  target_label text not null,
  change_type text not null check (change_type in ('numeric_correction', 'document_update', 'right_of_reply', 'editorial_style', 'methodology')),
  previous_text text,
  updated_text text not null,
  reason_and_source text not null,
  status text not null default 'published' check (status in ('open', 'published')),
  created_at timestamptz not null default now()
);

-- 5. Safe Citizen Submissions (بوابة إرسال الفواتير والشهادات — محمية بـ RLS: كتابة فقط للجمهور، قراءة للمحررين فقط)
create table if not exists public.citizen_submissions (
  id uuid primary key default gen_random_uuid(),
  dossier_slug text,
  category text not null,               -- 'receipt_price', 'workplace_testimony', 'public_service', 'document_tip', 'right_of_reply'
  city_region text,
  submission_text text not null,
  metadata_scrubbed_confirmed boolean not null default false,
  contact_optional_encrypted text,      -- Never exposed publicly
  review_status text not null default 'new' check (review_status in ('new', 'reviewing', 'verified_merged', 'archived')),
  created_at timestamptz not null default now()
);

-- Indexes for fast public search & filtering
create index if not exists idx_evidence_status on public.evidence_items(verification_status);
create index if not exists idx_evidence_sign on public.evidence_items(sign_code);
create index if not exists idx_dossiers_sign on public.dossiers(sign_code);
create index if not exists idx_changelog_date on public.changelog_entries(entry_date desc);

-- Row Level Security (RLS)
alter table public.traffic_signs enable row level security;
alter table public.dossiers enable row level security;
alter table public.evidence_items enable row level security;
alter table public.changelog_entries enable row level security;
alter table public.citizen_submissions enable row level security;

-- Public read access for open transparency tables
create policy "Public read traffic_signs" on public.traffic_signs for select using (true);
create policy "Public read published dossiers" on public.dossiers for select using (status in ('open_verification', 'published', 'updated'));
create policy "Public read evidence_items" on public.evidence_items for select using (true);
create policy "Public read changelog_entries" on public.changelog_entries for select using (true);

-- Citizen submissions: anyone can submit (INSERT), NO ONE public can SELECT/read others' tips!
create policy "Anyone can submit citizen tip" on public.citizen_submissions for insert with check (true);

-- 6. Newsletter Subscribers (نشرة دوس فرامل الأسبوعية — محمية بـ RLS: كتابة فقط للجمهور)
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  lang text not null default 'ar' check (lang in ('ar', 'en')),
  source text not null default 'homepage_brakes',
  status text not null default 'active' check (status in ('active', 'unsubscribed')),
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;
create policy "Anyone can subscribe to newsletter"
  on public.newsletter_subscribers
  for insert
  with check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');
