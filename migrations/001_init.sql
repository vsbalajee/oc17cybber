-- Migration: create schema and core tables for KAG Tiles

CREATE SCHEMA IF NOT EXISTS website_kag_tiles;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Leads
CREATE TABLE IF NOT EXISTS website_kag_tiles.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  company text,
  email text NOT NULL,
  phone text,
  message text,
  source text,
  consent boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS leads_created_at_idx ON website_kag_tiles.leads (created_at);

-- Vulnerability reports
CREATE TABLE IF NOT EXISTS website_kag_tiles.vuln_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_name text,
  reporter_email text NOT NULL,
  summary text NOT NULL,
  product_affected text,
  severity_guess text CHECK (severity_guess IN ('low','medium','high','critical')) DEFAULT 'low',
  attachment_url text,
  status text CHECK (status IN ('new','triage','duplicated','informative','accepted','remediated','closed')) DEFAULT 'new',
  created_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS vuln_reports_new_idx ON website_kag_tiles.vuln_reports ((status = 'new'));

-- Incidents
CREATE TABLE IF NOT EXISTS website_kag_tiles.incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_name text,
  contact_email text NOT NULL,
  short_description text NOT NULL,
  category text CHECK (category IN ('ransomware','compromise','phishing','other')) DEFAULT 'other',
  created_at timestamptz DEFAULT now()
);

-- Posts
CREATE TABLE IF NOT EXISTS website_kag_tiles.posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text CHECK (type IN ('blog','advisory','whitepaper')) DEFAULT 'blog',
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  body_md text NOT NULL,
  tags text[] DEFAULT ARRAY[]::text[],
  published_at timestamptz DEFAULT now(),
  author text,
  hero_url text
);
CREATE INDEX IF NOT EXISTS posts_published_idx ON website_kag_tiles.posts (published_at DESC);

-- Pages
CREATE TABLE IF NOT EXISTS website_kag_tiles.pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  body_md text NOT NULL,
  updated_at timestamptz DEFAULT now()
);
