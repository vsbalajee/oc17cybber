/* eslint-env jest */
const db = require('../../src/db');
const { execSync } = require('child_process');

beforeAll(async () => {
  // Ensure test DB is migrated and seeded
  execSync('node scripts/migrate.js', { env: process.env, stdio: 'inherit' });
  execSync('node scripts/seed.js', { env: process.env, stdio: 'inherit' });
});

afterAll(async () => {
  await db.close();
});

test('getPosts returns seeded posts', async () => {
  const posts = await db.getPosts();
  expect(Array.isArray(posts)).toBe(true);
  const slugs = posts.map((p) => p.slug);
  expect(slugs).toEqual(expect.arrayContaining(['welcome-to-kag-tiles', 'security-advisory-sample']));
});

test('insertLead stores a new lead and returns id', async () => {
  const lead = await db.insertLead({
    name: 'Unit Test',
    company: 'Unit Co',
    email: `unittest+${Date.now()}@example.com`,
    phone: '12345',
    message: 'Unit test lead',
    source: 'contact',
    consent: true
  });
  expect(lead).toHaveProperty('id');
});

test('insertVulnReport stores record', async () => {
  const r = await db.insertVulnReport({
    reporter_name: 'UT',
    reporter_email: `vuln+${Date.now()}@example.com`,
    summary: 'Unit test vuln',
    product_affected: 'UT Product',
    severity_guess: 'low'
  });
  expect(r).toHaveProperty('id');
  expect(r.status).toBe('new');
});

test('insertIncident stores record', async () => {
  const inc = await db.insertIncident({
    org_name: 'UT Org',
    contact_email: `inc+${Date.now()}@example.com`,
    short_description: 'Unit test incident',
    category: 'other'
  });
  expect(inc).toHaveProperty('id');
});
