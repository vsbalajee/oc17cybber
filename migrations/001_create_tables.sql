-- Migration: Create schema and tables for KAG Tiles (Postgres 18)
-- This migration is idempotent-friendly: check objects before creating.

-- Enable pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create application role (do not use as superuser in production). Set a secure password in DB admin.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'kag_app') THEN
    CREATE ROLE kag_app LOGIN PASSWORD 'change_me';
  END IF;
END$$;

-- Create database tables
CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  company text,
  email text NOT NULL,
  phone text,
  message text NOT NULL,
  source text NOT NULL DEFAULT 'contact',
  consent boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS vuln_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_name text,
  reporter_email text NOT NULL,
  summary text NOT NULL,
  product_affected text,
  severity_guess text CHECK (severity_guess IN ('low','medium','high','critical')) DEFAULT 'low',
  attachment_url text,
  status text CHECK (status IN ('new','triage','duplicated','informative','accepted','remediated','closed')) DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_name text NOT NULL,
  contact_email text NOT NULL,
  short_description text NOT NULL,
  category text CHECK (category IN ('ransomware','compromise','phishing','other')) DEFAULT 'other',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text CHECK (type IN ('blog','advisory','whitepaper')) NOT NULL,
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  body_md text NOT NULL,
  tags text[] DEFAULT ARRAY[]::text[],
  published_at timestamptz,
  author text,
  hero_url text
);

CREATE TABLE IF NOT EXISTS pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  body_md text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text,
  role text CHECK (role IN ('admin','editor','viewer')) DEFAULT 'viewer',
  password_hash text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Audit log table for form submissions and important events
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  resource_id uuid,
  ip_hash text,
  user_agent text,
  payload jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);
CREATE INDEX IF NOT EXISTS idx_vuln_status_created ON vuln_reports(status, created_at);
CREATE INDEX IF NOT EXISTS idx_posts_published_at ON posts(published_at);
CREATE INDEX IF NOT EXISTS idx_audit_created_at ON audit_logs(created_at);

-- Grants: allow application role limited privileges
GRANT SELECT, INSERT, UPDATE ON leads TO kag_app;
GRANT SELECT, INSERT, UPDATE ON vuln_reports TO kag_app;
GRANT SELECT, INSERT, UPDATE ON incidents TO kag_app;
GRANT SELECT, INSERT, UPDATE ON posts TO kag_app;
GRANT SELECT, INSERT, UPDATE ON pages TO kag_app;
GRANT SELECT, INSERT, UPDATE ON users TO kag_app;
GRANT INSERT ON audit_logs TO kag_app;

-- For convenience: grant usage on sequences (if any). Not required with gen_random_uuid()

-- End of migration
