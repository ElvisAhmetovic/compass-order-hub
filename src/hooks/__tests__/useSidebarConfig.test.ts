import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';

vi.mock('@/integrations/supabase/client', () => {
  const chain = { select: () => chain, limit: () => chain, single: () => new Promise(() => {}) };
  const channel = { on: () => channel, subscribe: () => channel, unsubscribe: () => {} };
  return { supabase: { from: () => chain, channel: () => channel } };
});

import { useSidebarConfig, SIDEBAR_CACHE_KEY } from '../useSidebarConfig';

describe('useSidebarConfig', () => {
  beforeEach(() => localStorage.clear());

  it('Given a remembered hidden list with Work Hours Admin, When the page refreshes, Then it is hidden on first render', () => {
    localStorage.setItem(SIDEBAR_CACHE_KEY, JSON.stringify(['Work Hours Admin']));
    const { result } = renderHook(() => useSidebarConfig());
    expect(result.current.isHidden('Work Hours Admin')).toBe(true);
    expect(result.current.ready).toBe(true);
  });

  it('Given nothing remembered, When settings have not loaded yet, Then the sidebar is not ready', () => {
    const { result } = renderHook(() => useSidebarConfig());
    expect(result.current.ready).toBe(false);
  });
});
