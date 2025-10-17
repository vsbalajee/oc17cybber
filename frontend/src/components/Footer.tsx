import React from 'react'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <p>© {new Date().getFullYear()} KAG Tiles — South India's No.1 Brand</p>
        <p>
          <a href="/sitemap.xml">Sitemap</a> • <a href="/robots.txt">Robots</a>
        </p>
      </div>
    </footer>
  )
}
