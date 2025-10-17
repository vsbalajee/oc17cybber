import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Services from './pages/Services';
import Contact from './pages/Contact';
import ThankYou from './pages/ThankYou';
import VulnerabilityDisclosure from './pages/VulnerabilityDisclosure';
import IncidentIntake from './pages/IncidentIntake';
import Resources from './pages/Resources';
import { useSite } from './context/SiteContext';

export default function App() {
  const site = useSite();
  return (
    <div>
      <header className="container header">
        <div>
          <h1>{site.title}</h1>
        </div>
        <nav className="nav">
          <Link to="/">Home</Link>
          <Link to="/services">Services</Link>
          <Link to="/resources">Resources</Link>
          <Link to="/vulnerability-disclosure">Vulnerability Disclosure</Link>
          <Link to="/incident-intake">Incident Intake</Link>
          <Link to="/contact">Contact</Link>
        </nav>
      </header>

      <main className="container" role="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/vulnerability-disclosure" element={<VulnerabilityDisclosure />} />
          <Route path="/incident-intake" element={<IncidentIntake />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/thank-you" element={<ThankYou />} />
        </Routes>
      </main>

      <footer className="container footer">
        <p>© {new Date().getFullYear()} KAG Tiles — South India's No.1 Brand</p>
      </footer>
    </div>
  );
}
