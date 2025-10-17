import React, { useState } from 'react';
import { postJson } from '../api/client';
import { useNavigate } from 'react-router-dom';

export default function IncidentIntake() {
  const nav = useNavigate();
  const [form, setForm] = useState({ org_name: '', contact_email: '', short_description: '', category: 'other' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.contact_email || !form.short_description) return setError('Email and description required');
    setBusy(true);
    try {
      await postJson('/api/incidents', form);
      nav('/thank-you');
    } catch (err: any) {
      setError(err.message || 'Submission failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2>Incident Intake</h2>
      <p>Provide a short description of the issue. Do not include secrets or credentials in the form.</p>
      <form onSubmit={submit}>
        <label className="form-field">Organization<input value={form.org_name} onChange={(e) => setForm({ ...form, org_name: e.target.value })} /></label>
        <label className="form-field">Contact email<input type="email" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} required /></label>
        <label className="form-field">Short description<textarea value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} required /></label>
        <label className="form-field">Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option value="ransomware">Ransomware</option><option value="compromise">Compromise</option><option value="phishing">Phishing</option><option value="other">Other</option></select></label>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <button className="button" type="submit" disabled={busy}>{busy ? 'Submitting…' : 'Submit'}</button>
      </form>
    </section>
  );
}
