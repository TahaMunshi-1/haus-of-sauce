export function assetUrl(path: string) {
  if (!path) return path;
  if (/^(https?:|data:|blob:)/.test(path)) return path;

  const base = import.meta.env.BASE_URL || '/';
  if (path.startsWith(base)) return path;

  return `${base}${path.replace(/^\//, '')}`;
}
