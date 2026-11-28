export const navItems = [
  { to: '/', label: 'Home', jp: 'ホーム', end: true },
  { to: '/inventory', label: 'Inventory', jp: '在庫', end: false },
  { to: '/collections', label: 'Collections', jp: 'コレクション', end: false },
  { to: '/brands', label: 'Brands', jp: 'メーカー', end: false },
  { to: '/journal', label: 'Journal', jp: '読み物', end: false },
  { to: '/contact', label: 'Contact', jp: 'お問い合わせ', end: false },
] as const;
