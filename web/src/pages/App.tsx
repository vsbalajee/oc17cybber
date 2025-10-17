import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import LeadForm from '../ui/LeadForm';
import VulnerabilityForm from '../ui/VulnerabilityForm';
import IncidentForm from '../ui/IncidentForm';
import PostsList from '../ui/PostsList';
import ThankYou from '../ui/ThankYou';

export default function App() {
  return (
    <div>
      <header style={{ padding: 16, borderBottom: '1px solid #eee' }}>
        <Link to="/" style={{ textDecoration: 'none', color: '#111' }}><h1>KAG Tiles</h1></Link>
        <nav>
          <Link to="/contact" style={{ marginRight: 12 }}>Contact</Link>
          <Link to="/vulnerability" style={{ marginRight: 12 }}>Vulnerability Disclosure</Link>
          <Link to="/incident" style={{ marginRight: 12 }}>Incident Intake</Link>
          <Link to="/resources">Resources</Link>
        </nav>
      </header>
      <main style={{ padding: 16 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/contact" element={<LeadForm />} />
          <Route path="/vulnerability" element={<VulnerabilityForm />} />
          <Route path="/incident" element={<IncidentForm />} />
          <Route path="/resources" element={<PostsList />} />
          <Route path="/thank-you" element={<ThankYou />} />
        </Routes>
      </main>
      <footer style={{ padding: 16, marginTop: 32, borderTop: '1px solid #eee' }}>
        <small>© {new Date().getFullYear()} KAG Tiles — South India's No.1 Brand</small>
      </footer>
    </div>
  );
}

function Home() {
  return (
    <section>
      <h2>Welcome to KAG Tiles</h2>
      <p>South India's No.1 Brand. Use the navigation to contact us, report a vulnerability, or submit an incident intake.</p>
    </section>
  );
}
