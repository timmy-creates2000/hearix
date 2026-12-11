import type { AudioItem, Category, CategorySlug, Creator, Mood, Series } from '@/data/types';
import { supabase } from './supabase';

/**
 * The app reads published rows from Supabase and sends one play event for
 * each listen. The admin panel reads the same tables, so its numbers are real.
 */

type ItemRow = {
  id: string;
  title: string;
  description: string | null;
  script: string | null;
  type: AudioItem['type'];
  category_slug: string;
  creator_id: string;
  moods: string[] | null;
  tags: string[] | null;
  access: 'free' | 'premium';
  duration_sec: number | null;
  audio_key: string | null;
  cover_url: string | null;
  book: AudioItem['book'] | null;
  published_at: string | null;
  play_count: number | null;
  editor_pick: boolean | null;
};

type CategoryRow = { slug: string; name: string; blurb: string | null; icon: string | null };
type CreatorRow = { id: string; name: string; bio: string | null; kind: 'house' | 'partner'; is_persona: boolean | null };
type SeriesRow = { id: string; title: string; subtitle: string | null; colors: string[] | null };
type LinkRow = { series_id: string; item_id: string; position: number | null };

export type LiveCatalog = {
  items: AudioItem[];
  categories: Category[];
  creators: Creator[];
  series: Series[];
};

function dateOnly(value: string | null): string {
  return value ? value.slice(0, 10) : '2026-01-01';
}

/** `audio/a-07.mp3` in the bucket becomes `r2:audio/a-07.mp3` for the player. */
function audioUrl(key: string | null): string {
  if (!key) return 'demo';
  return key.startsWith('r2:') ? key : `r2:${key}`;
}

function mapItem(row: ItemRow): AudioItem {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? '',
    script: row.script ?? '',
    type: row.type,
    categorySlug: row.category_slug as CategorySlug,
    creatorId: row.creator_id,
    moods: (row.moods ?? []) as Mood[],
    tags: row.tags ?? [],
    access: row.access === 'premium' ? 'premium' : 'free',
    durationSec: row.duration_sec ?? 0,
    audioUrl: audioUrl(row.audio_key),
    coverUrl: row.cover_url ?? undefined,
    book: row.book ?? undefined,
    publishedAt: dateOnly(row.published_at),
    playCount: row.play_count ?? 0,
    editorPick: Boolean(row.editor_pick),
    isAiVoice: true,
  };
}

function mapCategory(row: CategoryRow): Category {
  return {
    slug: row.slug as CategorySlug,
    name: row.name,
    blurb: row.blurb ?? '',
    icon: row.icon ?? 'book',
  };
}

function mapCreator(row: CreatorRow): Creator {
  return {
    id: row.id,
    name: row.name,
    bio: row.bio ?? '',
    kind: row.kind === 'partner' ? 'partner' : 'house',
    isPersona: row.is_persona ?? true,
  };
}

function mapSeries(row: SeriesRow, links: LinkRow[]): Series {
  const colors = row.colors ?? [];
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle ?? '',
    itemIds: links
      .filter((link) => link.series_id === row.id)
      .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
      .map((link) => link.item_id),
    colors: [colors[0] ?? '#2DD4BF', colors[1] ?? '#0F766E'],
  };
}

/** All published content. Returns null when the app has no keys or no network. */
export async function fetchLiveCatalog(): Promise<LiveCatalog | null> {
  if (!supabase) return null;
  const [itemRes, categoryRes, creatorRes, seriesRes, linkRes] = await Promise.all([
    supabase.from('items').select('*').eq('status', 'published').order('published_at', { ascending: false }),
    supabase.from('categories').select('slug, name, blurb, icon').order('position'),
    supabase.from('creators').select('id, name, bio, kind, is_persona').order('name'),
    supabase.from('series').select('id, title, subtitle, colors, status').eq('status', 'published'),
    supabase.from('series_items').select('series_id, item_id, position').order('position'),
  ]);

  if (itemRes.error || categoryRes.error || creatorRes.error) return null;

  const links = (linkRes.data ?? []) as LinkRow[];
  return {
    items: ((itemRes.data ?? []) as ItemRow[]).map(mapItem),
    categories: ((categoryRes.data ?? []) as CategoryRow[]).map(mapCategory),
    creators: ((creatorRes.data ?? []) as CreatorRow[]).map(mapCreator),
    series: ((seriesRes.data ?? []) as SeriesRow[]).map((row) => mapSeries(row, links)),
  };
}

/** One listen. The database adds 1 to the item play count. */
const recentPlays = new Map<string, number>();

export async function recordPlay(itemId: string): Promise<void> {
  if (!supabase) return;
  const now = Date.now();
  const last = recentPlays.get(itemId) ?? 0;
  if (now - last < 30_000) return; // A replay of the same item within 30s is one play.
  recentPlays.set(itemId, now);
  try {
    await supabase.rpc('bump_play_count', { p_item: itemId });
  } catch {
    // A play is not worth an error screen. The next one will try again.
  }
}

/** Preferences kept on the account, so a new phone shows the same app state. */
export async function loadUserState(userId: string): Promise<Record<string, unknown> | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from('user_state').select('data').eq('user_id', userId).maybeSingle();
  if (error || !data) return null;
  return (data.data ?? null) as Record<string, unknown> | null;
}

export async function saveUserState(userId: string, data: unknown): Promise<void> {
  if (!supabase) return;
  await supabase.from('user_state').upsert({ user_id: userId, data }, { onConflict: 'user_id' });
}
