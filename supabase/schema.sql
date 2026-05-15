-- ============================================================
-- DhandaBuzz — Supabase schema
-- Run this in the Supabase SQL editor of your own project.
-- ============================================================

-- Extensions ---------------------------------------------------
create extension if not exists "pgcrypto";

-- Helper: identify admin users from the users table. This keeps the
-- RLS policies readable and avoids duplicating the same subquery.
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.users u
    where u.id = auth.uid()
      and u.role = 'admin'
  );
$$;

-- Users --------------------------------------------------------
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  phone text,
  password_hash text,                         -- only used by custom auth-handler (optional)
  role text not null default 'user',          -- 'user' | 'admin'
  plan text not null default 'starter',       -- starter | growth | pro
  maals_balance integer not null default 0,
  created_at timestamptz not null default now()
);

-- AI provider catalog / usage ---------------------------------
create table if not exists public.ai_providers (
  id text primary key,
  name text not null,
  label_bn text not null,
  tasks text[] not null default '{}'::text[],
  env_keys text[] not null default '{}'::text[],
  color text not null default '#6B8578',
  fallback boolean not null default true,
  free_first boolean not null default true,
  notes text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_models (
  id text primary key,
  provider text not null,
  name text not null,
  category text not null,
  free boolean not null default true,
  context_window integer not null default 0,
  badge text,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_generation_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  provider text not null,
  model text not null,
  tool_id text,
  service_slug text,
  input jsonb not null,
  output jsonb not null,
  fallback boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  provider text not null,
  model text,
  tool_id text,
  task_group text,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  success boolean not null default true,
  error_message text,
  created_at timestamptz not null default now()
);

-- Departments / services --------------------------------------
create table if not exists public.service_departments (
  id text primary key,
  name text not null,
  name_bn text,
  slug text unique not null,
  description text,
  icon text,
  color text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.department_services (
  id text primary key,
  department_id text references public.service_departments(id) on delete cascade,
  title text not null,
  title_bn text,
  description text,
  deliverables jsonb,
  price_from integer not null default 0,
  timeline text,
  ai_action text,
  service_request_label text,
  route_slug text unique not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- CRM ----------------------------------------------------------
create table if not exists public.crm_leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  name text not null,
  phone text not null,
  email text,
  source text,
  service text,
  budget text,
  status text not null default 'new',
  next_follow_up_date timestamptz,
  notes text,
  ai_note text,
  owner_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.crm_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.crm_leads(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  note text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.crm_tasks (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.crm_leads(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  title text not null,
  due_date timestamptz,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table if not exists public.crm_activities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.crm_leads(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  type text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  type text not null,
  amount integer not null,
  reference_id text,
  note text,
  created_at timestamptz not null default now()
);

-- AI generations ----------------------------------------------
create table if not exists public.ai_generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  business_type text,
  business_name text,
  audience text,
  district text,
  product text,
  goal text,
  tone text,
  language text,
  output_type text,
  input jsonb,
  output jsonb not null,
  created_at timestamptz not null default now()
);

-- Service requests --------------------------------------------
create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  biz_name text,
  business_name text,
  industry text,
  problem text,
  current_problem text,
  service text,
  desired_service text,
  budget text,
  budget_range text,
  deadline text,
  refs text,
  contact_method text,
  contact_info text,
  notes text,
  status text not null default 'new',
  payment_status text not null default 'not_paid',
  admin_note text,
  verified_by uuid references public.users(id) on delete set null,
  -- statuses: new | contacted | qualified | proposal_sent | awaiting_payment
  --           payment_verification_pending | paid_active | in_progress | client_review
  --           revision | delivered | support | closed | cancelled
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Marketplace listings ----------------------------------------
create table if not exists public.marketplace_listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  title text not null,
  title_bn text,
  description text,
  price integer not null,                     -- BDT
  category text,
  image_url text,
  deliverables jsonb,
  status text not null default 'active',
  active boolean not null default true,
  featured boolean not null default false,
  approved_by uuid references public.users(id) on delete set null,
  approved_at timestamptz,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Orders -------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  listing_id uuid references public.marketplace_listings(id) on delete set null,
  amount integer not null,
  status text not null default 'pending',     -- pending | paid | delivered | refunded | cancelled
  payment_status text not null default 'not_paid',
  verified_by uuid references public.users(id) on delete set null,
  verified_at timestamptz,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Payments -----------------------------------------------------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  request_id uuid references public.service_requests(id) on delete set null,
  order_id uuid references public.orders(id) on delete set null,
  purpose text,                               -- short description
  amount integer not null,
  method text not null,                       -- bkash | nagad | upay | rocket
  payer_number text,
  receiver_number text,
  txn_id text,
  screenshot_path text,                       -- file stored in `payment-proofs` bucket
  screenshot_url text,                        -- signed URL or local URI fallback
  status text not null default 'verification_pending',
  payment_status text not null default 'verification_pending',
  -- statuses: not_paid | verification_pending | paid_verified | rejected | refund_requested | refunded
  admin_note text,
  verified_by uuid references public.users(id) on delete set null,
  verified_at timestamptz,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  notes text
);

-- Support tickets ---------------------------------------------
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  subject text not null,
  message text,
  status text not null default 'new',         -- new | open | waiting | resolved | closed
  priority text default 'normal',
  admin_response text,
  verified_by uuid references public.users(id) on delete set null,
  last_update timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Indexes ------------------------------------------------------
create index if not exists idx_service_requests_user on public.service_requests(user_id);
create index if not exists idx_payments_user on public.payments(user_id);
create index if not exists idx_payments_status on public.payments(status);
create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_tickets_user on public.support_tickets(user_id);

-- Row Level Security (basic, MVP) -----------------------------
alter table public.users               enable row level security;
alter table public.ai_generations      enable row level security;
alter table public.ai_generation_history enable row level security;
alter table public.ai_models           enable row level security;
alter table public.ai_providers        enable row level security;
alter table public.ai_usage_logs       enable row level security;
alter table public.crm_leads           enable row level security;
alter table public.crm_notes           enable row level security;
alter table public.crm_tasks           enable row level security;
alter table public.crm_activities      enable row level security;
alter table public.service_departments enable row level security;
alter table public.department_services enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.service_requests    enable row level security;
alter table public.orders              enable row level security;
alter table public.payments            enable row level security;
alter table public.support_tickets     enable row level security;
alter table public.marketplace_listings enable row level security;

-- Policies (very permissive for MVP — tighten in production!) --
drop policy if exists "users own row" on public.users;
create policy "users own row" on public.users
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists "admin update users" on public.users;
create policy "admin update users" on public.users
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read ai providers" on public.ai_providers;
create policy "public read ai providers" on public.ai_providers
  for select using (true);

drop policy if exists "admin manage ai providers" on public.ai_providers;
create policy "admin manage ai providers" on public.ai_providers
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read ai models" on public.ai_models;
create policy "public read ai models" on public.ai_models
  for select using (true);

drop policy if exists "admin manage ai models" on public.ai_models;
create policy "admin manage ai models" on public.ai_models
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "own ai history" on public.ai_generation_history;
create policy "own ai history" on public.ai_generation_history
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "admin ai history" on public.ai_generation_history;
create policy "admin ai history" on public.ai_generation_history
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "own ai usage logs" on public.ai_usage_logs;
create policy "own ai usage logs" on public.ai_usage_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "admin ai usage logs" on public.ai_usage_logs;
create policy "admin ai usage logs" on public.ai_usage_logs
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read departments" on public.service_departments;
create policy "public read departments" on public.service_departments
  for select using (true);

drop policy if exists "admin manage departments" on public.service_departments;
create policy "admin manage departments" on public.service_departments
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read department services" on public.department_services;
create policy "public read department services" on public.department_services
  for select using (true);

drop policy if exists "admin manage department services" on public.department_services;
create policy "admin manage department services" on public.department_services
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "own crm leads" on public.crm_leads;
create policy "own crm leads" on public.crm_leads
  for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "own crm notes" on public.crm_notes;
create policy "own crm notes" on public.crm_notes
  for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "own crm tasks" on public.crm_tasks;
create policy "own crm tasks" on public.crm_tasks
  for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "own crm activities" on public.crm_activities;
create policy "own crm activities" on public.crm_activities
  for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "own wallet transactions" on public.wallet_transactions;
create policy "own wallet transactions" on public.wallet_transactions
  for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

-- Marketplace is publicly readable
drop policy if exists "marketplace read all" on public.marketplace_listings;
create policy "marketplace read all" on public.marketplace_listings
  for select using (true);

drop policy if exists "admin manage marketplace" on public.marketplace_listings;
create policy "admin manage marketplace" on public.marketplace_listings
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "user submit listing" on public.marketplace_listings;
create policy "user submit listing" on public.marketplace_listings
  for insert with check (auth.uid() = user_id and status = 'pending_approval');

-- Authenticated users can manage their own data
drop policy if exists "own rows ai_generations" on public.ai_generations;
create policy "own rows ai_generations" on public.ai_generations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "admin rows ai_generations" on public.ai_generations;
create policy "admin rows ai_generations" on public.ai_generations
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "own rows service_requests" on public.service_requests;
create policy "own rows service_requests" on public.service_requests
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "admin rows service_requests" on public.service_requests;
create policy "admin rows service_requests" on public.service_requests
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "own rows orders" on public.orders;
create policy "own rows orders" on public.orders
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "admin rows orders" on public.orders;
create policy "admin rows orders" on public.orders
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "own rows payments" on public.payments;
create policy "own rows payments" on public.payments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "admin rows payments" on public.payments;
create policy "admin rows payments" on public.payments
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "own rows tickets" on public.support_tickets;
create policy "own rows tickets" on public.support_tickets
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "admin rows tickets" on public.support_tickets;
create policy "admin rows tickets" on public.support_tickets
  for all using (public.is_admin()) with check (public.is_admin());

-- Smart Card engine ------------------------------------------
create table if not exists public.benefit_packages (
  id text primary key,
  card_type text not null,
  title text not null,
  subtitle text,
  description text,
  badge text,
  price integer not null default 0,
  reservation_amount integer not null default 0,
  benefits jsonb not null default '[]'::jsonb,
  visible boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.nfc_cards (
  id text primary key,
  public_serial text unique not null,
  card_code text unique not null,
  card_type text not null,
  batch_id text,
  batch_label text,
  price integer not null default 0,
  reservation_amount integer not null default 0,
  status text not null default 'unassigned',
  design_id text,
  design_label text,
  assigned_user_id uuid references public.users(id) on delete set null,
  assigned_user_email text,
  assigned_user_name text,
  activation_date timestamptz,
  reservation_id text,
  replacement_of text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  card_id text references public.nfc_cards(id) on delete cascade,
  card_type text not null,
  user_id uuid references public.users(id) on delete cascade,
  user_email text,
  user_name text,
  status text not null default 'active',
  activation_date timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.member_benefits (
  id text primary key,
  card_id text references public.nfc_cards(id) on delete cascade,
  card_type text not null,
  user_id uuid references public.users(id) on delete cascade,
  owner_key text,
  title text not null,
  description text,
  category text,
  limit_quantity integer not null default 1,
  used_quantity integer not null default 0,
  credit_amount integer,
  status text not null default 'available',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.benefit_redemptions (
  id uuid primary key default gen_random_uuid(),
  benefit_id text not null,
  card_id text references public.nfc_cards(id) on delete cascade,
  card_type text not null,
  user_id uuid references public.users(id) on delete cascade,
  user_email text,
  service_request_id uuid references public.service_requests(id) on delete set null,
  status text not null default 'pending',
  title text not null,
  admin_note text,
  verified_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.card_reservations (
  id text primary key,
  card_id text references public.nfc_cards(id) on delete set null,
  card_type text not null,
  user_id uuid references public.users(id) on delete set null,
  buyer_name text not null,
  phone text not null,
  email text,
  business_name text not null,
  business_type text not null,
  selected_batch text,
  selected_design text,
  reservation_amount integer not null default 999,
  payment_method text,
  payment_status text not null default 'pending_payment',
  payment_id text,
  proof_path text,
  proof_url text,
  status text not null default 'pending_payment',
  admin_note text,
  assigned_user_id uuid references public.users(id) on delete set null,
  assigned_user_email text,
  card_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.service_credits (
  id uuid primary key default gen_random_uuid(),
  card_id text references public.nfc_cards(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  user_email text,
  balance integer not null default 0,
  source text,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.digital_product_access (
  id uuid primary key default gen_random_uuid(),
  card_id text references public.nfc_cards(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  user_email text,
  title text not null,
  status text not null default 'locked',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.card_security_logs (
  id uuid primary key default gen_random_uuid(),
  card_id text references public.nfc_cards(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  user_email text,
  type text not null,
  note text,
  severity text default 'normal',
  created_at timestamptz not null default now()
);

create table if not exists public.agent_requests (
  id uuid primary key default gen_random_uuid(),
  card_id text references public.nfc_cards(id) on delete set null,
  user_id uuid references public.users(id) on delete cascade,
  user_email text,
  package_name text not null,
  package_price text,
  blueprint text not null,
  status text not null default 'pending',
  verified_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_agents (
  id uuid primary key default gen_random_uuid(),
  card_id text references public.nfc_cards(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  user_email text,
  title text not null,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_nfc_cards_user on public.nfc_cards(assigned_user_id);
create index if not exists idx_card_reservations_user on public.card_reservations(user_id);
create index if not exists idx_member_benefits_user on public.member_benefits(user_id);
create index if not exists idx_benefit_redemptions_user on public.benefit_redemptions(user_id);
create index if not exists idx_agent_requests_user on public.agent_requests(user_id);
create index if not exists idx_service_credits_user on public.service_credits(user_id);

alter table public.benefit_packages enable row level security;
alter table public.nfc_cards enable row level security;
alter table public.memberships enable row level security;
alter table public.member_benefits enable row level security;
alter table public.benefit_redemptions enable row level security;
alter table public.card_reservations enable row level security;
alter table public.service_credits enable row level security;
alter table public.digital_product_access enable row level security;
alter table public.card_security_logs enable row level security;
alter table public.agent_requests enable row level security;
alter table public.ai_agents enable row level security;

drop policy if exists "public read benefit packages" on public.benefit_packages;
create policy "public read benefit packages" on public.benefit_packages
  for select using (true);

drop policy if exists "admin manage benefit packages" on public.benefit_packages;
create policy "admin manage benefit packages" on public.benefit_packages
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "own nfc cards" on public.nfc_cards;
create policy "own nfc cards" on public.nfc_cards
  for select using (auth.uid() = assigned_user_id or public.is_admin());

drop policy if exists "admin manage nfc cards" on public.nfc_cards;
create policy "admin manage nfc cards" on public.nfc_cards
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "own memberships" on public.memberships;
create policy "own memberships" on public.memberships
  for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "own member benefits" on public.member_benefits;
create policy "own member benefits" on public.member_benefits
  for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "own benefit redemptions" on public.benefit_redemptions;
create policy "own benefit redemptions" on public.benefit_redemptions
  for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "own card reservations" on public.card_reservations;
create policy "own card reservations" on public.card_reservations
  for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "own service credits" on public.service_credits;
create policy "own service credits" on public.service_credits
  for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "own digital access" on public.digital_product_access;
create policy "own digital access" on public.digital_product_access
  for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "own security logs" on public.card_security_logs;
create policy "own security logs" on public.card_security_logs
  for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "own agent requests" on public.agent_requests;
create policy "own agent requests" on public.agent_requests
  for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "own ai agents" on public.ai_agents;
create policy "own ai agents" on public.ai_agents
  for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

-- ============================================================
-- Storage bucket for payment screenshots
-- Run this in the Supabase dashboard → Storage, or via SQL:
-- ============================================================
insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', false)
on conflict (id) do nothing;

-- Allow authenticated users to upload to their own folder
drop policy if exists "user uploads own proof" on storage.objects;
create policy "user uploads own proof" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'payment-proofs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "user reads own proof" on storage.objects;
create policy "user reads own proof" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'payment-proofs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "admin reads payment proofs" on storage.objects;
create policy "admin reads payment proofs" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'payment-proofs'
    and public.is_admin()
  );

-- ============================================================
-- Seed marketplace listings (optional — match in-app demo data)
-- ============================================================
insert into public.marketplace_listings (title, description, price, category, deliverables)
values
  ('AI Growth Blueprint',     'Complete growth plan + 30 দিনের actionable roadmap',          4999, 'Growth',   '["30-day roadmap","Channel plan","KPI sheet"]'::jsonb),
  ('FB Content Starter Pack', '30 days facebook post + caption + visual prompt',              999,  'Content',  '["30 posts","Caption pack","Visual prompts"]'::jsonb),
  ('Messenger Sales Script Pack', 'High-converting messenger reply scripts (objection handling)', 1499, 'Sales',  '["Scripts","Objection handling","Templates"]'::jsonb),
  ('Landing Page Copy Pack', 'Premium converting landing page copy (Bangla/English)',         1999, 'Copy',    '["Hero copy","Sections","CTA variations"]'::jsonb),
  ('Small Business Launch Kit', 'Branding + content + funnel + payment setup',                 2999, 'Launch',  '["Branding","Funnel","Payment setup"]'::jsonb)
on conflict do nothing;
