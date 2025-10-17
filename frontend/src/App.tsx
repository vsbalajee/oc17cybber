import React, { useState } from 'react'
import api from './api'

export default function App(){
  const [view, setView] = useState<'home'|'contact'|'thanks'|'vuln'>('home')
  return (
    <div>
      <header className="container header">
        <div className="brand">
          <svg viewBox="0 0 100 100" aria-hidden focusable={false}><circle cx="50" cy="50" r="46" fill="#0b3d91"/></svg>
          <div>
            <h1 style={{margin:0}}>KAG Tiles</h1>
            <div style={{color:'#6b7280'}}>South India's No.1 Brand</div>
          </div>
        </div>
        <nav>
          <button className="button" onClick={()=>setView('contact')}>Contact</button>
        </nav>
      </header>

      <main className="container">
        {view==='home' && (
          <section>
            <h2>Welcome to KAG Tiles</h2>
            <p>We offer expert services for your business. Use Contact to request a quote or Vulnerability Disclosure to report security issues.</p>
            <div style={{display:'flex',gap:12}}>
              <button onClick={()=>setView('contact')} className="button">Contact / Quote</button>
              <button onClick={()=>setView('vuln')} className="button" style={{background:'#0b8d4f'}}>Vulnerability Disclosure</button>
            </div>
          </section>
        )}

        {view==='contact' && <ContactForm onSuccess={()=>setView('thanks')} />}

        {view==='thanks' && (
          <section>
            <h2>Thank you</h2>
            <p>We received your submission. An acknowledgement has been sent if you provided an email.</p>
            <button onClick={()=>setView('home')} className="button">Back to home</button>
          </section>
        )}

        {view==='vuln' && <VulnForm onSuccess={()=>setView('thanks')} />}
      </main>

      <footer className="container" style={{paddingTop:24}}>
        <small>© {new Date().getFullYear()} KAG Tiles — South India's No.1 Brand</small>
      </footer>
    </div>
  )
}

function ContactForm({onSuccess}:{onSuccess:()=>void}){
  const [loading,setLoading]=useState(false)
  const [data,setData]=useState({name:'',company:'',email:'',phone:'',message:'',consent:false})
  const handle=async(e:React.FormEvent)=>{
    e.preventDefault();
    if(!data.name||!data.email){alert('Name and email required');return}
    setLoading(true)
    try{
      await api.post('/api/leads', data)
      onSuccess()
    }catch(err){
      alert('Failed to submit. Please try again later.');
    }finally{setLoading(false)}
  }
  return (
    <form onSubmit={handle} aria-label="Contact Form">
      <h2>Contact / Quote</h2>
      <div className="two-col">
        <div className="form-row"><label>Name<input value={data.name} onChange={e=>setData({...data,name:e.target.value})} required/></label></div>
        <div className="form-row"><label>Company<input value={data.company} onChange={e=>setData({...data,company:e.target.value})}/></label></div>
      </div>
      <div className="two-col">
        <div className="form-row"><label>Email<input value={data.email} onChange={e=>setData({...data,email:e.target.value})} required type="email"/></label></div>
        <div className="form-row"><label>Phone<input value={data.phone} onChange={e=>setData({...data,phone:e.target.value})}/></label></div>
      </div>
      <div className="form-row"><label>Message<textarea value={data.message} onChange={e=>setData({...data,message:e.target.value})} rows={6}></textarea></label></div>
      <div className="form-row"><label><input type="checkbox" checked={data.consent} onChange={e=>setData({...data,consent:e.target.checked})}/> I consent to be contacted about my inquiry.</label></div>
      <div><button className="button" disabled={loading}>{loading? 'Sending...':'Send'}</button></div>
    </form>
  )
}

function VulnForm({onSuccess}:{onSuccess:()=>void}){
  const [loading,setLoading]=useState(false)
  const [form,setForm]=useState({reporter_name:'',reporter_email:'',summary:'',product_affected:'',severity_guess:'low'})
  const [file,setFile]=useState<File|undefined>()
  const handle=async(e:React.FormEvent)=>{
    e.preventDefault();
    if(!form.reporter_email||!form.summary){alert('Email and summary required');return}
    setLoading(true)
    try{
      const fd = new FormData();
      Object.entries(form).forEach(([k,v])=>fd.append(k,v as string))
      if(file) fd.append('attachment', file)
      await api.post('/api/vuln_reports', fd, { headers: {'Content-Type': 'multipart/form-data'} })
      onSuccess()
    }catch(err){ alert('Submission failed') }
    finally{ setLoading(false) }
  }
  return (
    <form onSubmit={handle} aria-label="Vulnerability Disclosure Form">
      <h2>Vulnerability Disclosure</h2>
      <p>Please avoid including credentials or sensitive PII. Acknowledgements are sent to the provided email.</p>
      <div className="form-row"><label>Your name<input value={form.reporter_name} onChange={e=>setForm({...form,reporter_name:e.target.value})}/></label></div>
      <div className="form-row"><label>Email<input value={form.reporter_email} onChange={e=>setForm({...form,reporter_email:e.target.value})} required type="email"/></label></div>
      <div className="form-row"><label>Summary<textarea value={form.summary} onChange={e=>setForm({...form,summary:e.target.value})} required rows={6}></textarea></label></div>
      <div className="form-row"><label>Product affected<input value={form.product_affected} onChange={e=>setForm({...form,product_affected:e.target.value})}/></label></div>
      <div className="form-row"><label>Severity<select value={form.severity_guess} onChange={e=>setForm({...form,severity_guess:e.target.value})}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option></select></label></div>
      <div className="form-row"><label>Attachment (optional, .pdf .zip .txt up to 10MB)<input type="file" onChange={e=>setFile(e.target.files?.[0])} /></label></div>
      <div><button className="button" disabled={loading}>{loading? 'Submitting...':'Submit report'}</button></div>
    </form>
  )
}
