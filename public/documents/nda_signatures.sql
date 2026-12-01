-- Run once in the Supabase SQL editor. Stores one row per signed NDA.
create table if not exists public.nda_signatures (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  doc_type text not null,
  doc_id text not null,
  doc_version text not null,
  signer_name text not null,
  signer_email text not null,
  signer_title text,
  signer_organization text,
  signer_relationship text,
  signer_role text,
  prior_inventions text,
  signed_at timestamptz not null,
  signed_at_client text,
  signed_at_display text,
  ip_address text,
  user_agent text,
  page_url text,
  copy_sha256 text not null,
  signed_copy_html text not null,
  emailed boolean
);

-- Lock the table: only the server-side service role key (used by api/nda-accept.js) can read or write it.
alter table public.nda_signatures enable row level security;
create index if not exists nda_signatures_email_idx on public.nda_signatures (signer_email);
create index if not exists nda_signatures_signed_at_idx on public.nda_signatures (signed_at desc);
