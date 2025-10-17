import React from 'react'
import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <section className="container hero">
      <h2>Welcome to KAG Tiles</h2>
      <p>
        KAG Tiles — South India's No.1 Brand for quality tiles. We provide tile supply,
        installation guidance and bespoke services for homes and enterprises.
      </p>

      <div className="cta">
        <Link to="/services" className="btn">Our Services</Link>
        <Link to="/contact" className="btn btn-outline">Get a Quote</Link>
      </div>

      <section className="features">
        <article>
          <h3>Quality First</h3>
          <p>Premium tiles with durable finishes and extensive designs.</p>
        </article>
        <article>
          <h3>Trusted</h3>
          <p>Thousands of satisfied customers across South India.</p>
        </article>
        <article>
          <h3>Expert Team</h3>
          <p>Experienced installation and post-sale support.</p>
        </article>
      </section>
    </section>
  )
}
