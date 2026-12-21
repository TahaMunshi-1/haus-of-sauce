import { Outlet, useLocation } from 'react-router';
import { useEffect } from 'react';
import gsap from 'gsap';
import { Nav } from './Nav';
import { Footer } from './Footer';
import { CartDrawer } from './CartDrawer';
import { Loader } from './Loader';

export function Layout() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.body.classList.toggle('is-home', location.pathname === '/');
    if (location.pathname === '/') return;
    const ctx = gsap.context(() => {
      gsap.from('.page-hero, .grab-card, .review-grid blockquote, .location-grid article, .story-editorial', {
        y: 36,
        duration: 0.85,
        stagger: 0.06,
        ease: 'power3.out',
      });
    });
    return () => ctx.revert();
  }, [location.pathname]);

  return (
    <>
      <Loader />
      <Nav />
      <CartDrawer />
      <Outlet />
      <Footer />
    </>
  );
}
