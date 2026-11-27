/**
 * Build an internal URL that respects the site's base path (/annu-portfolio/).
 * Never hard-code "/" for links or assets, always go through this.
 */
export function url(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const clean = path.replace(/^\//, '');
  return base + clean;
}
