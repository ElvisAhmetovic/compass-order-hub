import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';

const fetchMock = vi.fn();
vi.mock('@/integrations/supabase/client', () => {
  const chain = { select: () => chain, limit: () => chain, maybeSingle: () => fetchMock(), update: () => chain, eq: () => Promise.resolve({}) };
  const channel = { on: () => channel, subscribe: () => channel, unsubscribe: () => {} };
  return { supabase: { from: () => chain, channel: () => channel } };
});

import { useSidebarConfig, SIDEBAR_CACHE_KEY, __resetSidebarConfigStore } from '../useSidebarConfig';

describe('useSidebarConfig', () => {
  beforeEach(() => { localStorage.clear(); __resetSidebarConfigStore(); fetchMock.mockReset(); });

  it('Given a remembered hidden list with Work Hours Admin, When the page refreshes, Then it is hidden on first render', () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    localStorage.setItem(SIDEBAR_CACHE_KEY, JSON.stringify(['Work Hours Admin']));
    const { result } = renderHook(() => useSidebarConfig());
    expect(result.current.isHidden('Work Hours Admin')).toBe(true);
    expect(result.current.ready).toBe(true);
  });

  it('Given nothing remembered, When settings have not loaded yet, Then the sidebar is not ready', () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    const { result } = renderHook(() => useSidebarConfig());
    expect(result.current.ready).toBe(false);
  });

  it('Given a remembered list, When loading fails, Then the remembered choices are kept', async () => {
    fetchMock.mockResolvedValue({ data: null, error: { message: 'down' } });
    localStorage.setItem(SIDEBAR_CACHE_KEY, JSON.stringify(['Work Hours Admin']));
    const { result } = renderHook(() => useSidebarConfig());
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(result.current.isHidden('Work Hours Admin')).toBe(true);
  });

  it('Given two places use the sidebar choices, When they mount, Then choices load only once and agree', async () => {
    fetchMock.mockResolvedValue({ data: { id: 'c1', hidden_items: ['Work Hours Admin'] }, error: null });
    const a = renderHook(() => useSidebarConfig());
    const b = renderHook(() => useSidebarConfig());
    await waitFor(() => expect(a.result.current.isHidden('Work Hours Admin')).toBe(true));
    expect(b.result.current.isHidden('Work Hours Admin')).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
