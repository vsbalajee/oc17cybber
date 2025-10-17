-- Idempotent seeds for KAG Tiles
INSERT INTO website_kag_tiles.posts (id, type, slug, title, body_md, tags, published_at, author, hero_url)
VALUES
  ('7a3e9c8a-1111-4c0f-9012-aaaaaaaaaaa1','blog','welcome-kag-tiles','Welcome to KAG Tiles','Welcome to KAG Tiles official site.','{"company","news"}', now(), 'KAG Team', NULL)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO website_kag_tiles.posts (id, type, slug, title, body_md, tags, published_at, author)
VALUES
  ('7a3e9c8a-2222-4c0f-9012-bbbbbbbbbbb2','advisory','security-advisory-sample','Sample Security Advisory','This is a sample advisory for demonstration purposes.','{"security","advisory"}', now(), 'KAG Team')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO website_kag_tiles.leads (id, name, company, email, phone, message, source, consent)
VALUES
  ('11111111-1111-4111-8111-111111111111', 'Alice Bennett', 'Acme Corp', 'alice@example.com', '+91-9000000001', 'Looking for penetration testing', 'contact', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO website_kag_tiles.vuln_reports (id, reporter_name, reporter_email, summary, product_affected, severity_guess, status)
VALUES
  ('22222222-2222-4222-8222-222222222222', 'Researcher A', 'researcher@example.net', 'Sample vulnerability report (sanitized)', 'KAG Tiles Website', 'low', 'new')
ON CONFLICT (id) DO NOTHING;

INSERT INTO website_kag_tiles.incidents (id, org_name, contact_email, short_description, category)
VALUES
  ('33333333-3333-4333-8333-333333333333', 'Example Org', 'ir@example.org', 'Test incident entry', 'other')
ON CONFLICT (id) DO NOTHING;
