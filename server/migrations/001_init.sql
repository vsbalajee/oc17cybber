-- Create schema derived from category_company (website_kag_tiles)
CREATE SCHEMA IF NOT EXISTS website_kag_tiles;

-- Users table (minimal - optional for future admin)
CREATE TABLE IF NOT EXISTS website_kag_tiles.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  role TEXT DEFAULT 'viewer',
  password_hash TEXT,
  created_at timestamptz DEFAULT now()
);

-- Leads
CREATE TABLE IF NOT EXISTS website_kag_tiles.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  company TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  message TEXT,
  source TEXT,
  consent BOOLEAN DEFAULT false,
  created_at timestamptz DEFAULT now(),
  audit jsonb
);

-- Vulnerability reports
CREATE TABLE IF NOT EXISTS website_kag_tiles.vuln_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_name TEXT,
  reporter_email TEXT NOT NULL,
  summary TEXT NOT NULL,
  product_affected TEXT,
  severity_guess TEXT DEFAULT 'low',
  attachment_url TEXT,
  status TEXT DEFAULT 'new',
  created_at timestamptz DEFAULT now(),
  audit jsonb
);
CREATE INDEX IF NOT EXISTS idx_vuln_status ON website_kag_tiles.vuln_reports (status);

-- Incidents
CREATE TABLE IF NOT EXISTS website_kag_tiles.incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_name TEXT,
  contact_email TEXT NOT NULL,
  short_description TEXT NOT NULL,
  category TEXT DEFAULT 'other',
  created_at timestamptz DEFAULT now(),
  audit jsonb
);

-- Posts & Pages
CREATE TABLE IF NOT EXISTS website_kag_tiles.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT CHECK (type IN ('blog','advisory','whitepaper')) NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  body_md TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  published_at timestamptz,
  author TEXT,
  hero_url TEXT
);

CREATE TABLE IF NOT EXISTS website_kag_tiles.pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  body_md TEXT NOT NULL,
  updated_at timestamptz DEFAULT now()
);

-- Extensions (gen_random_uuid) on Postgres 13+ require pgcrypto or pgcrypto-like
-- Try to enable pgcrypto for gen_random_uuid; if not available, it's ok.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
