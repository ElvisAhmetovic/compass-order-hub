/** Human labels for CRM route segments, used by the top bar breadcrumbs. */
const SEGMENT_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  'active-orders': 'Orders',
  clients: 'Clients',
  companies: 'Companies',
  invoices: 'Invoices',
  'monthly-invoice-status': 'Invoice Status',
  reminders: 'Reminders',
  proposals: 'Proposals',
  offers: 'Offers',
  'monthly-packages': 'Monthly Packages',
  'yearly-packages': 'Yearly Packages',
  'customer-tickets': 'Customer Tickets',
  'tech-support': 'Tech Support',
  support: 'Support',
  'ai-outreach': 'AI Outreach',
  assistant: 'Assistant',
  'services-knowledge': 'Services Knowledge',
  'work-hours': 'Work Hours',
  'work-hours-admin': 'Work Hours Admin',
  'team-collaboration': 'Team Chat',
  settings: 'Settings',
  'user-management': 'User Management',
  analytics: 'Analytics',
  admin: 'Admin',
  social: 'Social Media',
  inventory: 'Inventory',
  deleted: 'Deleted',
  rankings: 'Rankings',
  reviews: 'Reviews',
};

function titleCase(seg: string): string {
  return seg.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export interface Crumb { label: string; href: string }

/** Ids (uuids / long numbers) collapse into a "Details" crumb so URLs never leak raw ids into the title. */
export function crmBreadcrumbs(pathname: string): Crumb[] {
  const parts = pathname.split('/').filter(Boolean);
  const crumbs: Crumb[] = [];
  let href = '';
  for (const p of parts) {
    href += `/${p}`;
    const isId = /^[0-9a-f-]{8,}$/i.test(p) || /^\d+$/.test(p);
    crumbs.push({ label: isId ? 'Details' : SEGMENT_LABELS[p] ?? titleCase(p), href });
  }
  return crumbs.length ? crumbs : [{ label: 'Dashboard', href: '/dashboard' }];
}
