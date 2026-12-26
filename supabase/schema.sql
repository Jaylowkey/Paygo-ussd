create extension if not exists pgcrypto;

create table if not exists public.ussd_sessions (
  session_id text primary key,
  phone_number text not null,
  service_code text not null,
  input_text text not null default '',
  response text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.recharge_orders (
  id uuid primary key default gen_random_uuid(),
  idempotency_key text not null unique,
  customer_phone text not null,
  recipient_phone text not null,
  operator text not null check (operator in ('vodacom','movitel')),
  amount_mzn integer not null check (amount_mzn between 10 and 5000),
  payment_method text not null check (payment_method in ('mpesa','emola')),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed','expired','refunded')),
  fulfillment_status text not null default 'not_started' check (fulfillment_status in ('not_started','queued','processing','delivered','failed','reversed')),
  provider_reference text,
  payment_reference text,
  failure_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists recharge_orders_created_at_idx on public.recharge_orders(created_at desc);
create index if not exists recharge_orders_customer_phone_idx on public.recharge_orders(customer_phone);

alter table public.ussd_sessions enable row level security;
alter table public.recharge_orders enable row level security;

-- Server-only tables: use the Supabase service role only in trusted server functions.
-- Never expose SUPABASE_SERVICE_ROLE_KEY in browser/client code.
