-- Idempotent seed data for website_kag_tiles
-- Deterministic UUIDs to avoid duplicate inserts.

INSERT INTO website_kag_tiles.posts (id, type, slug, title, body_md, tags, published_at, author, hero_url)
SELECT '11111111-1111-4111-8111-111111111111'::uuid, 'blog', 'welcome-to-kag-tiles', 'Welcome to KAG Tiles', 'Welcome to KAG Tiles - South India\'s No.1 Brand.', ARRAY['announcement'], now(), 'KAG Tiles', NULL
WHERE NOT EXISTS (SELECT 1 FROM website_kag_tiles.posts WHERE slug = 'welcome-to-kag-tiles');

INSERT INTO website_kag_tiles.posts (id, type, slug, title, body_md, tags, published_at, author, hero_url)
SELECT '22222222-2222-4222-8222-222222222222'::uuid, 'advisory', 'security-advisory-sample', 'Security Advisory Sample', 'Sample advisory content for KAG Tiles.', ARRAY['security','advisory'], now() - interval '7 days', 'KAG Tiles', NULL
WHERE NOT EXISTS (SELECT 1 FROM website_kag_tiles.posts WHERE slug = 'security-advisory-sample');

INSERT INTO website_kag_tiles.leads (id, name, company, email, phone, message, source, consent, created_at)
SELECT '33333333-3333-4333-8333-333333333333'::uuid, 'Test Lead', 'Example Co', 'lead@example.com', '9999999999', 'Interested in pentest services', 'contact', true, now()
WHERE NOT EXISTS (SELECT 1 FROM website_kag_tiles.leads WHERE email = 'lead@example.com');

INSERT INTO website_kag_tiles.vuln_reports (id, reporter_name, reporter_email, summary, product_affected, severity_guess, status, created_at)
SELECT '44444444-4444-4444-8444-444444444444'::uuid, 'Researcher One', 'researcher@example.com', 'Sample vulnerability report', 'Example Product', 'medium', 'new', now()
WHERE NOT EXISTS (SELECT 1 FROM website_kag_tiles.vuln_reports WHERE reporter_email = 'researcher@example.com' AND summary LIKE '%Sample%');

INSERT INTO website_kag_tiles.incidents (id, org_name, contact_email, short_description, category, created_at)
SELECT '55555555-5555-4555-8555-555555555555'::uuid, 'Example Org', 'sec@example.org', 'Suspected compromise', 'compromise', now()
WHERE NOT EXISTS (SELECT 1 FROM website_kag_tiles.incidents WHERE contact_email = 'sec@example.org');
