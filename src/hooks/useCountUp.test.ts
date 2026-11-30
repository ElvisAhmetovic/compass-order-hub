import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCountUp } from './useCountUp';

const setReduced = (reduced: boolean) => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: reduced, addEventListener() {}, removeEventListener() {} }) as never;
};

describe('useCountUp', () => {
  afterEach(() => vi.useRealTimers());

  it('shows the exact value at once when reduced motion is requested', () => {
    setReduced(true);
    const { result } = renderHook(() => useCountUp(42));
    expect(result.current).toBe(42);
  });

  it('ends on the exact value after the animation', async () => {
    setReduced(false);
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
    const { result } = renderHook(() => useCountUp(17, 300));
    expect(result.current).toBe(0);
    await act(async () => { vi.advanceTimersByTime(400); });
    expect(result.current).toBe(17);
  });
});
