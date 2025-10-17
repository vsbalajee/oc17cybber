import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function IncidentForm() {
  const [form, setForm] = useState({ org_name: '', contact_email: '', short_description: '', category: 'other', honeypot: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const handle = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target as any;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.contact_email || !form.short_description) return setError('Email and short description are required');
    setLoading(true);
    try {
      const r = await fetch('/api/incidents', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (!r.ok) {
        const body = await r.json();
        throw new Error(body?.error || 'Failed');
      }
      nav('/thank-you');
    } catch (err: any) {
      setError(err.message || 'Failed to submit');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} style={{ maxWidth: 720 }}>
      <h2>Incident Intake</h2>
      <p>Do not include secrets or credentials. This is a high-level intake form. Our team will follow up.</p>
      <label style={{ display: 'none' }}>Do not fill
        <input name="honeypot" value={form.honeypot} onChange={(e) => setForm({ ...form, honeypot: e.target.value })} />
      </label>
      <div>
        <label>Organization</label>
        <input name="org_name" value={form.org_name} onChange={handle} />
      </div>
      <div>
        <label>Contact email *</label>
        <input name="contact_email" type="email" value={form.contact_email} onChange={handle} required />
      </div>
      <div>
        <label>Short description *</label>
        <textarea name="short_description" value={form.short_description} onChange={handle} required />
      </div>
      <div>
        <label>Category</label>
        <select name="category" value={form.category} onChange={handle}>
          <option value="ransomware">Ransomware</option>
          <option value="compromise">Compromise</option>
          <option value="phishing">Phishing</option>
          <option value="other">Other</option>
        </select>
      </div>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <div>
        <button type="submit" disabled={loading}>{loading ? 'Submitting...' : 'Submit'}</button>
      </div>
    </form>
  );
}
