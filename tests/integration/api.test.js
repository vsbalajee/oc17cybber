/* eslint-env jest */
const request = require('supertest');
const app = require('../../src/app');
const db = require('../../src/db');
const { execSync } = require('child_process');

beforeAll(async () => {
  // Prepare DB for integration tests
  execSync('node scripts/migrate.js', { env: process.env, stdio: 'inherit' });
  execSync('node scripts/seed.js', { env: process.env, stdio: 'inherit' });
});

afterAll(async () => {
  await db.close();
});

test('GET /health returns ok', async () => {
  const res = await request(app).get('/health');
  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty('status', 'ok');
});

test('POST /api/contact returns 201 for valid payload', async () => {
  const payload = {
    name: 'Integration Lead',
    company: 'Integration Co',
    email: `integration+${Date.now()}@example.com`,
    phone: '9999999999',
    message: 'Need services',
    source: 'contact',
    consent: true
  };
  const res = await request(app).post('/api/contact').send(payload);
  expect(res.status).toBe(201);
  expect(res.body).toHaveProperty('id');
});

test('POST /api/vuln returns 201 for valid payload without attachment', async () => {
  const payload = {
    reporter_name: 'Int Tester',
    reporter_email: `intvuln+${Date.now()}@example.com`,
    summary: 'Integration vuln report',
    product_affected: 'Integration Product',
    severity_guess: 'medium'
  };
  const res = await request(app).post('/api/vuln').field(payload);
  expect(res.status).toBe(201);
  expect(res.body).toHaveProperty('id');
});

test('POST /api/incident returns 201 for valid payload', async () => {
  const payload = {
    org_name: 'Int Org',
    contact_email: `intincident+${Date.now()}@example.com`,
    short_description: 'Integration incident',
    category: 'phishing'
  };
  const res = await request(app).post('/api/incident').send(payload);
  expect(res.status).toBe(201);
  expect(res.body).toHaveProperty('id');
});

test('GET /api/posts returns posts array', async () => {
  const res = await request(app).get('/api/posts');
  expect(res.status).toBe(200);
  expect(Array.isArray(res.body.posts)).toBe(true);
});
