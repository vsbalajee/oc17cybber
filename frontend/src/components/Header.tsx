import React from 'react'
import { Link } from 'react-router-dom'
import Logo from '../../assets/logo.svg'

export default function Header() {
  return (
    <header className="site-header">
      <div className="container">
        <div className="brand">
          <img src={Logo} alt="KAG Tiles logo" className="logo" />
          <div className="brand-text">
            <h1>KAG Tiles</h1>
            <p className="tagline">South India's No.1 Brand</p>
          </div>
        </div>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/services">Services</Link>
          <Link to="/contact">Contact</Link>
        </nav>
      </div>
    </header>
  )
}
