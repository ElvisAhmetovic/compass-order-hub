import { describe, it, expect } from 'vitest';
import { statusTone } from '../statusTone';
import { isPublicSitePath } from '../workspaceRoutes';

describe('statusTone', () => {
  it('Given a paid or completed item, Then it is green', () => {
    expect(statusTone('paid')).toBe('success');
    expect(statusTone('Completed')).toBe('success');
  });
  it('Given a waiting item, Then it is amber', () => {
    expect(statusTone('pending')).toBe('warning');
    expect(statusTone('invoice sent')).toBe('warning');
  });
  it('Given an item being worked on, Then it is blue', () => {
    expect(statusTone('in-progress')).toBe('info');
    expect(statusTone('In Progress')).toBe('info');
  });
  it('Given an overdue or problem item, Then it is red', () => {
    expect(statusTone('overdue')).toBe('danger');
    expect(statusTone('not_submitted')).toBe('danger');
  });
  it('Given a draft, cancelled or unknown item, Then it is grey', () => {
    expect(statusTone('draft')).toBe('neutral');
    expect(statusTone('cancelled')).toBe('neutral');
    expect(statusTone('something-else')).toBe('neutral');
  });
});

describe('isPublicSitePath', () => {
  it('Given public marketing pages, Then they keep the public look', () => {
    expect(isPublicSitePath('/')).toBe(true);
    expect(isPublicSitePath('/kontakt')).toBe(true);
    expect(isPublicSitePath('/confirm-offer/abc')).toBe(true);
  });
  it('Given CRM and client portal pages, Then they get the workspace look', () => {
    expect(isPublicSitePath('/dashboard')).toBe(false);
    expect(isPublicSitePath('/client/invoices')).toBe(false);
  });
});

import { safeSearchTerm } from '@/components/layout/GlobalSearch';
describe('safeSearchTerm', () => {
  it('Given a search with filter-breaking characters, Then they are removed', () => {
    expect(safeSearchTerm('acme,(x)*%')).toBe('acme  x');
  });
});
