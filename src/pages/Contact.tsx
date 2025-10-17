import React, { useState } from 'react';
import { postJson } from '../api/client';
import { useNavigate } from 'react-router-dom';

export default function Contact() {
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', company: '', email: '', phone: '', message: '', consent: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await postJson('/api/leads', { ...form, source: 'contact' });
      nav('/thank-you');
    } catch (err: any) {
      setError(err.message || 'Submission failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2>Contact / Request a Quote</h2>
      <form onSubmit={submit}>
        <label className="form-field">Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
        <label className="form-field">Company<input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></label>
        <label className="form-field">Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
        <label className="form-field">Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
        <label className="form-field">Message<textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
        <label style={{display:'block'}}><input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} /> I consent to processing my data for follow-up.</label>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <button className="button" type="submit" disabled={busy}>{busy ? 'Submitting…' : 'Submit'}</button>
      </form>
    </section>
  );
}
