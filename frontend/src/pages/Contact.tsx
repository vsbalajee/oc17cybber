import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

export default function Contact() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', company: '', email: '', phone: '', message: '', consent: true })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function onChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value, type, checked } = e.target as HTMLInputElement
    setForm((s) => ({ ...s, [name]: type === 'checkbox' ? checked : value }))
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await axios.post(`${import.meta.env.VITE_API_BASE_URL || '/api'}/contact`, form, {
        timeout: 10000
      })
      navigate('/thank-you')
    } catch (err) {
      setError('An error occurred while submitting. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="container">
      <h2>Contact / Request a Quote</h2>
      <form className="form" onSubmit={onSubmit} noValidate>
        <label>
          Full name
          <input name="name" value={form.name} onChange={onChange} required />
        </label>
        <label>
          Company
          <input name="company" value={form.company} onChange={onChange} />
        </label>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={onChange} required />
        </label>
        <label>
          Phone
          <input name="phone" value={form.phone} onChange={onChange} />
        </label>
        <label>
          Message
          <textarea name="message" value={form.message} onChange={onChange} rows={5} />
        </label>
        <label className="consent">
          <input type="checkbox" name="consent" checked={form.consent} onChange={onChange as any} />
          I consent to be contacted regarding my inquiry. See privacy policy.
        </label>

        {error && <div className="error">{error}</div>}

        <div className="actions">
          <button type="submit" className="btn" disabled={loading}>{loading ? 'Sending...' : 'Send'}</button>
        </div>
      </form>
    </section>
  )
}
