import { useEffect, useState } from 'react';
import { loadCutout } from '../experience/cutout';
import { assetUrl } from '../utils/assetUrl';

const cache = new Map<string, string>();

export function CutoutImg({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const resolved = assetUrl(src);
  const [url, setUrl] = useState(cache.get(resolved) ?? resolved);

  useEffect(() => {
    let live = true;
    if (cache.has(resolved)) {
      setUrl(cache.get(resolved) as string);
      return;
    }
    loadCutout(resolved, 900).then((canvas) => {
      const next = canvas.toDataURL('image/png');
      cache.set(resolved, next);
      if (live) setUrl(next);
    });
    return () => {
      live = false;
    };
  }, [resolved]);

  return <img src={url} alt={alt} className={className} />;
}
