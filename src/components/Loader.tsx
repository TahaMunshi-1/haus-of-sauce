import { useEffect, useState } from 'react';
import { assetUrl } from '../utils/assetUrl';

function isHomePath() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '') || '/';
  return path === '/' || path === base;
}

export function Loader() {
  const [visible, setVisible] = useState(() => !isHomePath());
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const next = Math.min(100, ((now - start) / 1200) * 100);
      setProgress(next);
      if (next < 100) {
        frame = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => setVisible(false), 240);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  if (!visible) return null;

  return (
    <div className="loader" role="status" aria-live="polite">
      <img src={assetUrl('/brand/logo.png')} alt="Haus of Sauce" className="loader-logo" />
      <p className="eyebrow">There's room at the table.</p>
      <div className="loader-bar">
        <span style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
