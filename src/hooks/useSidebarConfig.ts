// Global sidebar configuration hook - reads from Supabase sidebar_config table
import { useState, useEffect, useCallback } from 'react';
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

export function useSidebarConfig() {
  const [cached] = useState<string[] | null>(() => readCachedHiddenItems());
  const [hiddenItems, setHiddenItems] = useState<string[]>(cached ?? []);
  const [loaded, setLoaded] = useState(false);
  const [configId, setConfigId] = useState<string | null>(null);

  useEffect(() => {
    const fetchConfig = async () => {
      const { data, error } = await supabase
        .from('sidebar_config')
        .select('id, hidden_items')
        .limit(1)
        .single();

      if (!error && data) {
        setConfigId(data.id);
        const items = (data.hidden_items as string[]) ?? [];
        setHiddenItems(items);
        writeCache(items);
      }
      setLoaded(true);
    };

    fetchConfig();

    const channel = supabase
      .channel('sidebar-config-realtime')
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'sidebar_config',
      }, (payload) => {
        const newItems = (payload.new as any).hidden_items as string[];
        setHiddenItems(newItems ?? []);
        writeCache(newItems ?? []);
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, []);

  const toggleItem = useCallback(async (label: string) => {
    if (!configId) return;
    const next = hiddenItems.includes(label)
      ? hiddenItems.filter(i => i !== label)
      : [...hiddenItems, label];

    setHiddenItems(next);
    writeCache(next);

    await supabase
      .from('sidebar_config')
      .update({ hidden_items: next, updated_at: new Date().toISOString() })
      .eq('id', configId);
  }, [configId, hiddenItems]);

  const isHidden = useCallback((label: string) => hiddenItems.includes(label), [hiddenItems]);

  const ready = loaded || cached !== null;

  return { hiddenItems, toggleItem, isHidden, ready };
}
