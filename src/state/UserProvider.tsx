import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { loadJSON, saveJSON } from '@/lib/storage';
import { dayKey, lastDays } from '@/lib/format';
import { loadUserState, saveUserState } from '@/lib/db';
import { useAuth } from './AuthProvider';
import type { Goal, Playlist, VoiceTone } from '@/data/types';

export const STREAK_SECONDS = 120;

type UserData = {
  goals: Goal[];
  voiceTone: VoiceTone;
  onboardingDone: boolean;
  favorites: string[];
  history: string[];
  progress: Record<string, number>;
  playlists: Playlist[];
  days: Record<string, number>;
  reminder: string | null;
  recentSearches: string[];
  follows: string[];
  prefs: {
    newReleases: boolean;
    creatorPosts: boolean;
    downloadQuality: 'standard' | 'high';
  };
};

const initialData: UserData = {
  goals: [],
  voiceTone: 'calm',
  onboardingDone: false,
  favorites: [],
  history: [],
  progress: {},
  playlists: [],
  days: {},
  reminder: '19:00',
  recentSearches: [],
  follows: [],
  prefs: { newReleases: true, creatorPosts: true, downloadQuality: 'standard' },
};

type UserContextValue = UserData & {
  ready: boolean;
  streak: number;
  streakToday: boolean;
  streakDays: { key: string; active: boolean }[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
  addToHistory: (id: string) => void;
  progressFor: (id: string) => number;
  saveProgress: (id: string, seconds: number) => void;
  addListening: (seconds: number) => void;
  setGoals: (goals: Goal[]) => void;
  setVoiceTone: (tone: VoiceTone) => void;
  finishOnboarding: () => void;
  createPlaylist: (name: string) => string;
  addToPlaylist: (playlistId: string, itemId: string) => void;
  removeFromPlaylist: (playlistId: string, itemId: string) => void;
  setReminder: (time: string | null) => void;
  addRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;
  isFollowing: (creatorId: string) => boolean;
  toggleFollow: (creatorId: string) => void;
  setPrefs: (next: Partial<UserData['prefs']>) => void;
};

const UserContext = createContext<UserContextValue | null>(null);

function computeStreak(days: Record<string, number>): number {
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = dayKey(d);
    if ((days[key] ?? 0) >= STREAK_SECONDS) {
      streak += 1;
    } else if (i === 0) {
      continue; // Today is not over yet. Do not break the run.
    } else {
      break;
    }
  }
  return streak;
}

export function UserProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [data, setData] = useState<UserData>(initialData);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);
  /** User id whose account copy has been read. Saves wait for this. */
  const synced = useRef<string | null>(null);

  useEffect(() => {
    let alive = true;
    loadJSON<UserData>('user', initialData).then((stored) => {
      if (!alive) return;
      setData({ ...initialData, ...stored });
      setReady(true);
      loaded.current = true;
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    const timer = setTimeout(() => {
      void saveJSON('user', data);
    }, 300);
    return () => clearTimeout(timer);
  }, [data]);

  // Signed in: read the copy on the account. It wins over this device.
  useEffect(() => {
    if (!user) {
      synced.current = null;
      return;
    }
    let alive = true;
    const deviceLoaded = loadJSON<UserData>('user', initialData);
    Promise.all([deviceLoaded, loadUserState(user.id)]).then(([local, remote]) => {
      if (!alive) return;
      if (remote) setData({ ...initialData, ...local, ...remote });
      synced.current = user.id;
    });
    return () => {
      alive = false;
    };
  }, [user]);

  // Signed in: keep the account copy in step with this device.
  useEffect(() => {
    if (!user || synced.current !== user.id) return;
    const timer = setTimeout(() => {
      void saveUserState(user.id, data);
    }, 900);
    return () => clearTimeout(timer);
  }, [data, user]);

  const patch = useCallback((next: Partial<UserData>) => {
    setData((prev) => ({ ...prev, ...next }));
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      favorites: prev.favorites.includes(id) ? prev.favorites.filter((f) => f !== id) : [id, ...prev.favorites],
    }));
  }, []);

  const addToHistory = useCallback((id: string) => {
    setData((prev) => ({ ...prev, history: [id, ...prev.history.filter((h) => h !== id)].slice(0, 50) }));
  }, []);

  const saveProgress = useCallback((id: string, seconds: number) => {
    setData((prev) => ({ ...prev, progress: { ...prev.progress, [id]: Math.max(0, Math.round(seconds)) } }));
  }, []);

  const addListening = useCallback((seconds: number) => {
    setData((prev) => {
      const key = dayKey();
      return { ...prev, days: { ...prev.days, [key]: (prev.days[key] ?? 0) + seconds } };
    });
  }, []);

  const finishOnboarding = useCallback(() => patch({ onboardingDone: true }), [patch]);

  const createPlaylist = useCallback((name: string) => {
    const id = `p-${Date.now()}`;
    setData((prev) => ({ ...prev, playlists: [...prev.playlists, { id, name, itemIds: [] }] }));
    return id;
  }, []);

  const addToPlaylist = useCallback((playlistId: string, itemId: string) => {
    setData((prev) => ({
      ...prev,
      playlists: prev.playlists.map((p) =>
        p.id === playlistId && !p.itemIds.includes(itemId) ? { ...p, itemIds: [...p.itemIds, itemId] } : p,
      ),
    }));
  }, []);

  const removeFromPlaylist = useCallback((playlistId: string, itemId: string) => {
    setData((prev) => ({
      ...prev,
      playlists: prev.playlists.map((p) =>
        p.id === playlistId ? { ...p, itemIds: p.itemIds.filter((i) => i !== itemId) } : p,
      ),
    }));
  }, []);

  const toggleFollow = useCallback((creatorId: string) => {
    setData((prev) => ({
      ...prev,
      follows: prev.follows.includes(creatorId)
        ? prev.follows.filter((id) => id !== creatorId)
        : [creatorId, ...prev.follows],
    }));
  }, []);

  const addRecentSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (clean.length < 2) return;
    setData((prev) => ({ ...prev, recentSearches: [clean, ...prev.recentSearches.filter((t) => t !== clean)].slice(0, 6) }));
  }, []);

  const value = useMemo<UserContextValue>(() => {
    const streak = computeStreak(data.days);
    const todayKey = dayKey();
    return {
      ...data,
      ready,
      streak,
      streakToday: (data.days[todayKey] ?? 0) >= STREAK_SECONDS,
      streakDays: lastDays(7).map((key) => ({ key, active: (data.days[key] ?? 0) >= STREAK_SECONDS })),
      isFavorite: (id) => data.favorites.includes(id),
      toggleFavorite,
      addToHistory,
      progressFor: (id) => data.progress[id] ?? 0,
      saveProgress,
      addListening,
      setGoals: (goals) => patch({ goals }),
      setVoiceTone: (voiceTone) => patch({ voiceTone }),
      finishOnboarding,
      createPlaylist,
      addToPlaylist,
      removeFromPlaylist,
      setReminder: (reminder) => patch({ reminder }),
      addRecentSearch,
      clearRecentSearches: () => patch({ recentSearches: [] }),
      isFollowing: (creatorId) => data.follows.includes(creatorId),
      toggleFollow,
      setPrefs: (next) => setData((prev) => ({ ...prev, prefs: { ...prev.prefs, ...next } })),
    };
  }, [data, ready, patch, toggleFavorite, addToHistory, saveProgress, addListening, finishOnboarding, createPlaylist, addToPlaylist, removeFromPlaylist, addRecentSearch, toggleFollow]);

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used inside UserProvider');
  return ctx;
}
