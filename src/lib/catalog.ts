import {
  categories as seedCategories,
  creators as seedCreators,
  items as seedItems,
  series as seedSeries,
  slides,
} from '@/data/content';
import type { AudioItem, Category, CategorySlug, Creator, Goal, Mood, PromoSlide, Series, VoiceTone } from '@/data/types';

export { slides };
export type { AudioItem, Category, CategorySlug, Creator, Goal, Mood, PromoSlide, Series, VoiceTone };

/** Rows that ship with the app. Live rows from the database win over these. */
const SEED = {
  items: seedItems,
  creators: seedCreators,
  categories: seedCategories,
  series: seedSeries,
};

/**
 * These arrays are shared by every screen. They are changed in place, so an
 * import such as `import { items } from '@/lib/catalog'` always sees the
 * newest rows without the screens asking for them again.
 */
export const categories: Category[] = [...seedCategories];
export const creators: Creator[] = [...seedCreators];
export const items: AudioItem[] = [...seedItems];
export const series: Series[] = [...seedSeries];

export type CatalogData = {
  items?: AudioItem[];
  categories?: Category[];
  creators?: Creator[];
  series?: Series[];
};

let liveRows = 0;

function replace<T>(target: T[], next: T[]) {
  target.splice(0, target.length, ...next);
}

/** Live rows first. Seed rows fill the gaps only. */
function mergeRows<T>(seedRows: T[], live: T[], key: (row: T) => string): T[] {
  const seen = new Set(live.map(key));
  return [...live, ...seedRows.filter((row) => !seen.has(key(row)))];
}

/** Puts the rows from Supabase into the app. Safe to call more than once. */
export function applyCatalog(data: CatalogData) {
  replace(items, mergeRows(SEED.items, data.items ?? [], (row) => row.id));
  replace(categories, mergeRows(SEED.categories, data.categories ?? [], (row) => row.slug));
  replace(creators, mergeRows(SEED.creators, data.creators ?? [], (row) => row.id));
  replace(series, mergeRows(SEED.series, data.series ?? [], (row) => row.id));
  liveRows = data.items?.length ?? 0;
}

/** How many published items came from the database. */
export function liveItemCount(): number {
  return liveRows;
}

/** Show a play at once, before the database answers. */
export function bumpPlayCount(id: string) {
  const item = items.find((i) => i.id === id);
  if (item) item.playCount += 1;
}

export function getItem(id: string): AudioItem | undefined {
  return items.find((i) => i.id === id);
}

export function getCreator(id: string): Creator | undefined {
  return creators.find((c) => c.id === id);
}

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function creatorName(item: AudioItem): string {
  return getCreator(item.creatorId)?.name ?? 'Hearix Studio';
}

export function byCategory(slug: CategorySlug): AudioItem[] {
  return items.filter((i) => i.categorySlug === slug);
}

export function getSeries(id: string): Series | undefined {
  return series.find((s) => s.id === id);
}

export function seriesItems(s: Series): AudioItem[] {
  return s.itemIds.map(getItem).filter((i): i is AudioItem => Boolean(i));
}

export function creatorItems(creatorId: string): AudioItem[] {
  return items.filter((i) => i.creatorId === creatorId).sort((a, b) => b.playCount - a.playCount);
}

export function creatorInitials(name: string): string {
  return name
    .split(' ')
    .filter((word) => word.length > 2)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

export function daily(): AudioItem[] {
  if (items.length === 0) return [];
  const seed = new Date().getDate();
  return [items[seed % items.length], items[(seed + 3) % items.length], items[(seed + 7) % items.length]].filter(
    (i): i is AudioItem => Boolean(i),
  );
}

/**
 * Real behaviour, not just a goal list: the user's own history and the real
 * play counts decide the order. Editor picks fill the space when data is thin.
 */
export function forYou(goals: Goal[], history: string[] = []): AudioItem[] {
  const fromHistory = new Set(
    history
      .map(getItem)
      .filter((i): i is AudioItem => Boolean(i))
      .map((i) => i.categorySlug),
  );
  const moods = moodForGoal(goals);
  const scored = items
    .map((item) => {
      let score = 0;
      if (goals.includes(item.categorySlug as Goal)) score += 4;
      if (fromHistory.has(item.categorySlug)) score += 2.5;
      if (item.moods.some((m) => moods.includes(m))) score += 1;
      if (item.editorPick) score += 0.5;
      score += Math.min(item.playCount / 100_000, 1);
      return { item, score };
    })
    .filter((entry) => entry.score >= 4)
    .sort((a, b) => b.score - a.score);
  if (scored.length > 0) return scored.map((entry) => entry.item);
  return items
    .filter((i) => i.editorPick)
    .sort((a, b) => b.playCount - a.playCount)
    .slice(0, 6);
}

function moodForGoal(goals: Goal[]): Mood[] {
  const moods: Mood[] = [];
  if (goals.includes('study')) moods.push('focused', 'unmotivated');
  if (goals.includes('gym')) moods.push('energised', 'tired');
  if (goals.includes('confidence')) moods.push('nervous');
  if (goals.includes('business')) moods.push('focused');
  if (goals.includes('calm')) moods.push('stressed', 'tired');
  return moods;
}

export function newest(): AudioItem[] {
  return [...items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function topSummaries(): AudioItem[] {
  return items.filter((i) => i.type === 'summary').sort((a, b) => b.playCount - a.playCount);
}

export function editorPicks(): AudioItem[] {
  return items.filter((i) => i.editorPick);
}

/** Real plays from the database drive this list. */
export function trending(): AudioItem[] {
  return [...items].sort((a, b) => b.playCount - a.playCount).slice(0, 8);
}

export function byMood(mood: Mood): AudioItem[] {
  return items.filter((i) => i.moods.includes(mood));
}

export type SearchFilters = {
  type?: 'motivation' | 'podcast' | 'summary';
  maxMinutes?: number;
  access?: 'free' | 'premium';
};

export function searchItems(query: string, filters: SearchFilters = {}): AudioItem[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (filters.type && item.type !== filters.type) return false;
    if (filters.maxMinutes && item.durationSec > filters.maxMinutes * 60) return false;
    if (filters.access && item.access !== filters.access) return false;
    if (!q) return true;
    const creator = creatorName(item).toLowerCase();
    const book = item.book ? `${item.book.title} ${item.book.author}`.toLowerCase() : '';
    const haystack =
      `${item.title} ${item.description} ${item.tags.join(' ')} ${item.categorySlug} ${creator} ${book}`.toLowerCase();
    return q.split(/\s+/).every((word) => haystack.includes(word));
  });
}

/**
 * "Play something for right now": goals first, then the hour of the day.
 */
export function playNow(goals: Goal[], date = new Date()): AudioItem {
  const hour = date.getHours();
  const morning = hour >= 5 && hour < 11;
  const evening = hour >= 19 || hour < 1;

  let pool = forYou(goals);
  if (pool.length === 0) pool = items;

  if (evening) {
    const calm = pool.filter((i) => i.categorySlug === 'calm');
    if (calm.length > 0) return calm[0]!;
  }
  if (morning) {
    const pushing = pool.filter((i) => i.categorySlug !== 'calm');
    if (pushing.length > 0) return pushing[0]!;
  }
  const short = pool.filter((i) => i.durationSec <= 360);
  return short[0] ?? pool[0] ?? items[0]!;
}
