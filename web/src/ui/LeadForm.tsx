import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function LeadForm() {
  const [form, setForm] = useState({ name: '', company: '', email: '', phone: '', message: '', consent: true, honeypot: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const handle = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type, checked } = e.target as any;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.name || !form.email) return setError('Name and email are required');
    setLoading(true);
    try {
      const r = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, source: 'contact' }) });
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
    <form onSubmit={submit} style={{ maxWidth: 680 }}>
      <h2>Contact / Quote</h2>

      <label style={{ display: 'none' }}>Do not fill
        <input name="honeypot" value={form.honeypot} onChange={handle} />
      </label>

      <div>
        <label>Name *</label>
        <input name="name" value={form.name} onChange={handle} required />
      </div>
      <div>
        <label>Company</label>
        <input name="company" value={form.company} onChange={handle} />
      </div>
      <div>
        <label>Email *</label>
        <input name="email" type="email" value={form.email} onChange={handle} required />
      </div>
      <div>
        <label>Phone</label>
        <input name="phone" value={form.phone} onChange={handle} />
      </div>
      <div>
        <label>Message</label>
        <textarea name="message" value={form.message} onChange={handle} />
      </div>
      <div>
        <label>
          <input name="consent" type="checkbox" checked={form.consent} onChange={handle} /> I consent to be contacted regarding my enquiry.
        </label>
      </div>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <div>
        <button type="submit" disabled={loading}>{loading ? 'Sending...' : 'Send'}</button>
      </div>
    </form>
  );
}
