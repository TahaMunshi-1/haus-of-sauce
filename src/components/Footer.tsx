import { Link } from 'react-router';
import { CutoutImg } from './CutoutImg';
import { brand } from '../data/catalog';
import { assetUrl } from '../utils/assetUrl';

export function Footer() {
  return (
    <footer className="site-footer">
      <p className="footer-display">There's room at the table.</p>
      <div className="footer-brand">
        <img src={assetUrl('/brand/logo.png')} alt="Haus of Sauce" />
        <p>Premium OG Smokey BBQ Sauce. Made in the USA.</p>
        <CutoutImg
          className="footer-bottle"
          src="/provided/lineup.png"
          alt="Haus of Sauce bottle lineup"
        />
      </div>
      <div>
        <h2>Navigate</h2>
        <Link to="/">Home</Link>
        <Link to="/shop">Shop</Link>
        <Link to="/story">Our Story</Link>
        <Link to="/find-us">Where to find us</Link>
        <Link to="/reviews">Reviews</Link>
        <Link to="/faqs">FAQs</Link>
        <Link to="/contact">Contact</Link>
      </div>
      <div>
        <h2>Contact</h2>
        <a href={`mailto:${brand.email}`}>{brand.email}</a>
        <a href={brand.instagram} target="_blank" rel="noreferrer">
          Instagram
        </a>
        <a href={brand.facebook} target="_blank" rel="noreferrer">
          Facebook
        </a>
      </div>
      <div>
        <h2>Policies</h2>
        <Link to="/accessibility">Accessibility</Link>
        <Link to="/privacy">Privacy Policy</Link>
        <Link to="/terms">Terms & Conditions</Link>
        <Link to="/refunds">Refund Policy</Link>
      </div>
      <p className="footer-copy">© Copyright 2026 Haus of Sauce | All Right Reserved.</p>
    </footer>
  );
}
