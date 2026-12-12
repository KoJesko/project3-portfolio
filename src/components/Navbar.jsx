import React, { useState } from 'react';
import { Link } from '../router';

const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Trophies', href: '#pride' },
  { label: 'Contact', href: '#contact' },
];

function Navbar({ theme, onToggleTheme, onBlog }) {
  // Section anchors live on the home page; from a blog page they need the path too.
  const sectionHref = (hash) => (onBlog ? `/${hash}` : hash);

  const [menuOpen, setMenuOpen] = useState(false);

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <a href={sectionHref('#hero')} className="navbar-logo">
          AK<span className="accent">.</span>
        </a>
        <button
          type="button"
          className={`navbar-toggle ${menuOpen ? 'active' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
        <ul className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          {navLinks.map((link) => (
            <li key={link.label}>
              <a href={sectionHref(link.href)} onClick={handleLinkClick}>
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <Link to="/blog" onClick={handleLinkClick} className={onBlog ? 'active' : undefined} aria-current={onBlog ? 'page' : undefined}>
              Blog
            </Link>
          </li>
        </ul>
        <button
          type="button"
          className="theme-toggle theme-toggle-right"
          onClick={onToggleTheme}
          aria-label={`Switch theme (current: ${theme})`}
          title="Switch theme"
        >
          Theme: {theme}
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
