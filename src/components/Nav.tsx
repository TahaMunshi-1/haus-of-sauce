import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import { openCart, selectCartCount } from '../redux/cartSlice';
import { assetUrl } from '../utils/assetUrl';

const pageLinks = [
  { to: '/shop', label: 'Shop' },
  { to: '/story', label: 'Story' },
  { to: '/find-us', label: 'Find us' },
  { to: '/contact', label: 'Contact' },
];

const homeLinks = [
  { to: '#flavors', label: 'Flavors' },
  { to: '#inside', label: 'Inside' },
  { to: '#shop', label: 'Shop' },
  { to: '#range', label: 'Range' },
];

export function Nav() {
  const count = useAppSelector(selectCartCount);
  const dispatch = useAppDispatch();
  const location = useLocation();
  const onHome = location.pathname === '/';
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <header className={`site-nav ${onHome ? '' : 'in light'}`}>
      <Link to="/" className="nav-logo" onClick={() => setMenuOpen(false)}>
        <img src={assetUrl('/brand/logo.png')} alt="Haus of Sauce" />
      </Link>

      <nav className="pill" id="pill" aria-label="Primary">
        <i className="hl" id="hl" />
        {onHome
          ? homeLinks.map((link) => (
              <a key={link.to} href={link.to}>
                {link.label}
              </a>
            ))
          : pageLinks.map((link) => (
              <NavLink key={link.to} to={link.to}>
                {link.label}
              </NavLink>
            ))}
      </nav>

      <div className="nav-r">
        <button
          className="basket"
          id="basket"
          type="button"
          onClick={() => dispatch(openCart())}
          aria-label={`Cart, ${count} items`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 8h14l-1.4 11H6.4z" />
            <path d="M9 8a3 3 0 0 1 6 0" />
          </svg>
          <span className={`badge ${count > 0 ? 'on' : ''}`}>{count}</span>
        </button>
        <Link to="/shop" className="nav-shop">
          Shop
        </Link>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-label="Open menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>
      </div>

      <div className={`mobile-menu ${menuOpen ? 'is-open' : ''}`}>
        {pageLinks.map((link) => (
          <NavLink key={link.to} to={link.to} onClick={() => setMenuOpen(false)}>
            {link.label}
          </NavLink>
        ))}
        <NavLink to="/reviews" onClick={() => setMenuOpen(false)}>
          Reviews
        </NavLink>
        <NavLink to="/faqs" onClick={() => setMenuOpen(false)}>
          FAQs
        </NavLink>
      </div>
    </header>
  );
}
