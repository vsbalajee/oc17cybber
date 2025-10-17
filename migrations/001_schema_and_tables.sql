-- Migration: create schema and tables for website_kag_tiles
-- Idempotent: safe to run multiple times

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create schema
CREATE SCHEMA IF NOT EXISTS website_kag_tiles;

-- Create role for application (may require superuser to run)
DO $$
BEGIN
   IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'webapp') THEN
      CREATE ROLE webapp NOLOGIN;
   END IF;
END$$;

-- Leads table
CREATE TABLE IF NOT EXISTS website_kag_tiles.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  company text,
  email text NOT NULL,
  phone text,
  message text,
  source text NOT NULL DEFAULT 'contact',
  consent boolean NOT NULL DEFAULT false,
  ip_hash text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Vulnerability reports
CREATE TYPE website_kag_tiles.vuln_status AS ENUM ('new','triage','duplicated','informative','accepted','remediated','closed');
CREATE TYPE website_kag_tiles.severity_guess AS ENUM ('low','medium','high','critical');

CREATE TABLE IF NOT EXISTS website_kag_tiles.vuln_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_name text,
  reporter_email text NOT NULL,
  summary text NOT NULL,
  product_affected text,
  severity_guess website_kag_tiles.severity_guess DEFAULT 'low',
  attachment_url text,
  status website_kag_tiles.vuln_status DEFAULT 'new',
  ip_hash text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Incidents
CREATE TYPE website_kag_tiles.incident_category AS ENUM ('ransomware','compromise','phishing','other');

CREATE TABLE IF NOT EXISTS website_kag_tiles.incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_name text NOT NULL,
  contact_email text NOT NULL,
  short_description text NOT NULL,
  category website_kag_tiles.incident_category DEFAULT 'other',
  ip_hash text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Posts
CREATE TABLE IF NOT EXISTS website_kag_tiles.posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'blog',
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  body_md text NOT NULL,
  tags text[] DEFAULT '{}',
  published_at timestamptz,
  author text,
  hero_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Pages
CREATE TABLE IF NOT EXISTS website_kag_tiles.pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  body_md text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Grants: allow the webapp role to use the schema and tables
GRANT USAGE ON SCHEMA website_kag_tiles TO webapp;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA website_kag_tiles TO webapp;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_posts_published_at ON website_kag_tiles.posts (published_at);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON website_kag_tiles.leads (created_at);
CREATE INDEX IF NOT EXISTS idx_vuln_status_created_at ON website_kag_tiles.vuln_reports (status, created_at);
