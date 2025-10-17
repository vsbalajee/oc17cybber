-- Create schema and base tables for KAG Tiles (website_kag_tiles)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE SCHEMA IF NOT EXISTS website_kag_tiles;

-- Users (optional for future admin; password hashing not used here)
CREATE TABLE IF NOT EXISTS website_kag_tiles.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text,
  role text DEFAULT 'viewer',
  password_hash text,
  created_at timestamptz DEFAULT now()
);

-- Leads
CREATE TABLE IF NOT EXISTS website_kag_tiles.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  company text,
  email text NOT NULL,
  phone text,
  message text NOT NULL,
  source text NOT NULL DEFAULT 'contact',
  consent boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Vulnerability reports
CREATE TABLE IF NOT EXISTS website_kag_tiles.vuln_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_name text,
  reporter_email text NOT NULL,
  summary text NOT NULL,
  product_affected text NOT NULL,
  severity_guess text NOT NULL DEFAULT 'low',
  attachment_url text,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz DEFAULT now()
);

-- Incidents
CREATE TABLE IF NOT EXISTS website_kag_tiles.incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_name text NOT NULL,
  contact_email text NOT NULL,
  short_description text NOT NULL,
  category text NOT NULL DEFAULT 'other',
  created_at timestamptz DEFAULT now()
);

-- Posts
CREATE TABLE IF NOT EXISTS website_kag_tiles.posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'blog',
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  body_md text NOT NULL,
  tags text[] DEFAULT ARRAY[]::text[],
  published_at timestamptz,
  author text,
  hero_url text
);

-- Pages
CREATE TABLE IF NOT EXISTS website_kag_tiles.pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  body_md text NOT NULL,
  updated_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_vuln_reports_open ON website_kag_tiles.vuln_reports (created_at) WHERE status = 'new';
CREATE INDEX IF NOT EXISTS idx_posts_published ON website_kag_tiles.posts (published_at);

-- Grant basic usage to PUBLIC (for simplicity). In production, create application roles and restrict access.
GRANT USAGE ON SCHEMA website_kag_tiles TO PUBLIC;
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA website_kag_tiles TO PUBLIC;
