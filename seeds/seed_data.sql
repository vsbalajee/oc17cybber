-- Idempotent seed data for KAG Tiles (fixed UUIDs)

SET search_path = website_kag_tiles, public;

-- Posts (10 sample posts)
INSERT INTO posts (id, type, slug, title, body_md, tags, published_at, author, hero_url)
VALUES
('11111111-0000-4000-8000-000000000001','blog','secure-deployment-checklist','Secure Deployment Checklist','## Secure Deployment\nA checklist for secure deployments','{AppSec,Cloud}', now()-interval '20 days','KAG Team', NULL)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO posts (id, type, slug, title, body_md, tags, published_at, author)
VALUES
('11111111-0000-4000-8000-000000000002','advisory','kag-advisory-2024-01','KAG Advisory 2024-01','Detailed advisory content goes here.','{Advisory,Cloud}', now()-interval '15 days','Security Team')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO posts (id, type, slug, title, body_md, tags, published_at, author)
VALUES
('11111111-0000-4000-8000-000000000003','blog','penetration-testing-101','Penetration Testing 101','Introductory guide to penetration testing.','{AppSec,Testing}', now()-interval '10 days','KAG Team')
ON CONFLICT (slug) DO NOTHING;

-- Additional sample posts
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM posts WHERE slug='cloud-security-basics') THEN
    INSERT INTO posts (id,type,slug,title,body_md,tags,published_at,author) VALUES
    ('11111111-0000-4000-8000-000000000004','blog','cloud-security-basics','Cloud Security Basics','Cloud security fundamentals.','{Cloud,Guide}', now()-interval '8 days','KAG Team');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM posts WHERE slug='vulnerability-disclosure-policy') THEN
    INSERT INTO posts (id,type,slug,title,body_md,tags,published_at,author) VALUES
    ('11111111-0000-4000-8000-000000000005','whitepaper','vulnerability-disclosure-policy','Vulnerability Disclosure Policy','Policy body here.','{Policy,Disclosure}', now()-interval '30 days','KAG Team');
  END IF;
END$$;

-- Pages
INSERT INTO pages (id, slug, title, body_md)
VALUES
('22222222-0000-4000-8000-000000000001','home','KAG Tiles - South India\'s No.1 Brand','Welcome to KAG Tiles. We provide security-focused services and resources.')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO pages (id, slug, title, body_md)
VALUES
('22222222-0000-4000-8000-000000000002','vulnerability-disclosure','Vulnerability Disclosure','Please read our policy and submit reports via the Vulnerability Disclosure form. PGP key: https://www.kagtiles.com/pgp.pub')
ON CONFLICT (slug) DO NOTHING;

-- Leads (10 sample leads)
INSERT INTO leads (id, name, company, email, phone, message, source, consent, created_at)
VALUES
('33333333-0000-4000-8000-000000000001','A. Kumar','ACME Tiles','akumar@example.com','+919900000001','Interested in enterprise audit','contact', true, now()-interval '12 days')
ON CONFLICT DO NOTHING;

INSERT INTO leads (id, name, company, email, phone, message, source, consent)
VALUES
('33333333-0000-4000-8000-000000000002','R. Iyer','TilesCo','riyer@example.com',NULL,'Requesting quote for pentest','quote', true)
ON CONFLICT DO NOTHING;

-- Vulnerability reports (5 sample)
INSERT INTO vuln_reports (id, reporter_name, reporter_email, summary, product_affected, severity_guess, status)
VALUES
('44444444-0000-4000-8000-000000000001', 'Security Researcher', 'researcher1@example.com', 'Example XSS in demo app', 'DemoApp', 'medium', 'new')
ON CONFLICT DO NOTHING;

INSERT INTO vuln_reports (id, reporter_name, reporter_email, summary, product_affected, severity_guess, status)
VALUES
('44444444-0000-4000-8000-000000000002', NULL, 'anon@example.com', 'Open redirect found', 'Public Site', 'low', 'triage')
ON CONFLICT DO NOTHING;

-- Incidents (3 sample)
INSERT INTO incidents (id, org_name, contact_email, short_description, category)
VALUES
('55555555-0000-4000-8000-000000000001','Org A','security@orga.com','Detected suspicious activity on mail servers','compromise')
ON CONFLICT DO NOTHING;
