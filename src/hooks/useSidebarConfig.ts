// Global sidebar configuration - one shared store backed by the Supabase sidebar_config table.
// Loaded once per app session and shared by every Sidebar and the Settings checklist.
import { useCallback, useSyncExternalStore } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const SIDEBAR_CACHE_KEY = 'sidebar_hidden_items';

export function readCachedHiddenItems(): string[] | null {
  try {
    const raw = localStorage.getItem(SIDEBAR_CACHE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : null;
  } catch {
    return null;
  }
}

function writeCache(items: string[]) {
  try { localStorage.setItem(SIDEBAR_CACHE_KEY, JSON.stringify(items)); } catch { /* ignore */ }
}

type State = { hiddenItems: string[]; configId: string | null; loaded: boolean; hasCache: boolean };

let state: State | null = null;
let started = false;
const listeners = new Set<() => void>();

function getState(): State {
  if (!state) {
    const cached = readCachedHiddenItems();
    state = { hiddenItems: cached ?? [], configId: null, loaded: false, hasCache: cached !== null };
  }
  return state;
}

function setState(patch: Partial<State>) {
  state = { ...getState(), ...patch };
  if (patch.hiddenItems) writeCache(patch.hiddenItems);
  listeners.forEach((l) => l());
}

async function fetchConfig(attempt = 0): Promise<void> {
  const { data, error } = await supabase
    .from('sidebar_config')
    .select('id, hidden_items')
    .limit(1)
    .maybeSingle();
  if (error || !data) {
    // Keep last known choices; retry once quietly.
    if (attempt === 0) {
      setTimeout(() => { void fetchConfig(1); }, 2000);
    } else {
      setState({ loaded: true });
    }
    return;
  }
  setState({ configId: data.id, hiddenItems: (data.hidden_items as string[]) ?? [], loaded: true });
}

function start() {
  if (started) return;
  started = true;
  void fetchConfig();
  supabase
    .channel('sidebar-config-realtime')
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'sidebar_config' }, (payload) => {
      const next = (payload.new as { hidden_items?: string[] | null }).hidden_items;
      if (Array.isArray(next)) setState({ hiddenItems: next });
    })
    .subscribe();
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** Test-only: reset the shared store. */
export function __resetSidebarConfigStore() {
  state = null;
  started = false;
  listeners.clear();
}

export function useSidebarConfig() {
  const s = useSyncExternalStore(subscribe, getState, getState);

  const toggleItem = useCallback(async (label: string) => {
    const { configId, hiddenItems } = getState();
    if (!configId) return;
    const next = hiddenItems.includes(label)
      ? hiddenItems.filter((i) => i !== label)
      : [...hiddenItems, label];
    setState({ hiddenItems: next });
    await supabase
      .from('sidebar_config')
      .update({ hidden_items: next, updated_at: new Date().toISOString() })
      .eq('id', configId);
  }, []);

  const isHidden = useCallback((label: string) => s.hiddenItems.includes(label), [s.hiddenItems]);
  const ready = s.loaded || s.hasCache;

  return { hiddenItems: s.hiddenItems, toggleItem, isHidden, ready };
}
