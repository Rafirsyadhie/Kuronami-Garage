export const navItems = [
  { to: '/', label: 'Home', end: true },
  { to: '/inventory', label: 'Inventory', end: false },
  { to: '/collections', label: 'Collections', end: false },
  { to: '/brands', label: 'Brands', end: false },
  { to: '/journal', label: 'Journal', end: false },
  { to: '/contact', label: 'Contact', end: false },
] as const;

/** Secondary destinations listed under the main links in the mobile menu. */
export const extraItems = [
  { to: '/decoder', label: 'Code decoder' },
  { to: '/compare', label: 'Compare' },
] as const;
