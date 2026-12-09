/**
 * Resolves static files in `public/` relative to Vite's configured `base` URL
 * so assets work both at root `/` and under GitHub Pages subpaths like `/<repo>/`.
 */
export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}
