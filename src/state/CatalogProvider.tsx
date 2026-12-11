import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { applyCatalog, liveItemCount } from '@/lib/catalog';
import { fetchLiveCatalog } from '@/lib/db';
import { isSupabaseConfigured } from '@/lib/supabase';

type CatalogContextValue = {
  /** Rows have been read once (or failed once). */
  ready: boolean;
  /** True when the database gave at least one published item. */
  live: boolean;
  /** How many published items came from the database. */
  liveItems: number;
  /** Changes when new rows land, so screens redraw. */
  version: number;
  reload: () => Promise<void>;
};

const CatalogContext = createContext<CatalogContextValue | null>(null);

/**
 * Reads published items, categories, creators and series from Supabase at
 * start. The admin panel writes the same rows, so new content shows up here.
 */
export function CatalogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({ ready: !isSupabaseConfigured, live: false, liveItems: 0, version: 0 });

  const reload = useCallback(async () => {
    const data = await fetchLiveCatalog();
    if (!data) {
      setState((prev) => ({ ...prev, ready: true }));
      return;
    }
    applyCatalog(data);
    setState((prev) => ({ ready: true, live: data.items.length > 0, liveItems: liveItemCount(), version: prev.version + 1 }));
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const value = useMemo<CatalogContextValue>(() => ({ ...state, reload }), [state, reload]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside CatalogProvider');
  return ctx;
}
