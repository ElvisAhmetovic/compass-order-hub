import { describe, it, expect } from 'vitest';
import { crmBreadcrumbs } from '../crmBreadcrumbs';

describe('crmBreadcrumbs', () => {
  it('labels known sections', () => {
    expect(crmBreadcrumbs('/work-hours-admin')).toEqual([{ label: 'Work Hours Admin', href: '/work-hours-admin' }]);
  });
  it('turns record ids into a Details crumb', () => {
    const c = crmBreadcrumbs('/clients/3f2a9c1e-1111-2222-3333-444455556666');
    expect(c.map((x) => x.label)).toEqual(['Clients', 'Details']);
  });
  it('falls back to Dashboard for the root', () => {
    expect(crmBreadcrumbs('/')[0].label).toBe('Dashboard');
  });
});
