import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText } from '@/components/AppText';
import { AudioCard } from '@/components/AudioCard';
import { Screen, Chip, EmptyState } from '@/components/ui';
import { categories, byMood, type AudioItem } from '@/lib/catalog';
import { searchItems, type SearchFilters } from '@/lib/catalog';
import { categoryColors, colors, fonts, radius, space } from '@/theme';
import type { Mood } from '@/data/types';
import { useUser } from '@/state/UserProvider';
import { useCatalog } from '@/state/CatalogProvider';

const MOODS: { key: Mood; label: string }[] = [
  { key: 'stressed', label: 'Stressed' },
  { key: 'tired', label: 'Tired' },
  { key: 'nervous', label: 'Nervous' },
  { key: 'unmotivated', label: 'Unmotivated' },
  { key: 'focused', label: 'Focused' },
  { key: 'energised', label: 'Energised' },
];

const TYPES: { key: SearchFilters['type']; label: string }[] = [
  { key: 'motivation', label: 'Motivation' },
  { key: 'summary', label: 'Summary' },
  { key: 'podcast', label: 'Podcast' },
];

const LENGTHS = [
  { label: 'Under 5 min', value: 5 },
  { label: 'Under 10 min', value: 10 },
  { label: 'Under 15 min', value: 15 },
];

export default function SearchScreen() {
  const router = useRouter();
  const { version } = useCatalog(); // Redraw when new rows land from Supabase.
  const { width } = useWindowDimensions();
  const { recentSearches, addRecentSearch, clearRecentSearches } = useUser();
  const [query, setQuery] = useState('');
  const [type, setType] = useState<SearchFilters['type']>(undefined);
  const [maxMinutes, setMaxMinutes] = useState<number | undefined>(undefined);
  const [mood, setMood] = useState<Mood | undefined>(undefined);

  const results = useMemo(() => {
    const list = searchItems(query, { type, maxMinutes });
    return mood ? list.filter((i) => i.moods.includes(mood)) : list;
  }, [query, type, maxMinutes, mood, version]);

  const openItem = (item: AudioItem) => router.push(`/item/${item.id}`);
  const searching = query.trim().length > 0;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <AppText variant="h1">Search</AppText>
          <AppText variant="body" color={colors.slate}>
            Find a voice for this moment.
          </AppText>
        </View>

        <View style={styles.searchField}>
          <Ionicons name="search" size={18} color={colors.slate} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => addRecentSearch(query)}
            placeholder="Title, tag, book, creator"
            placeholderTextColor={colors.slateDim}
            style={styles.input}
            returnKeyType="search"
            accessibilityLabel="Search audio"
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery('')} accessibilityLabel="Clear search" hitSlop={10}>
              <Ionicons name="close-circle" size={18} color={colors.slateDim} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {TYPES.map((t) => (
            <Chip key={t.label} label={t.label} active={type === t.key} onPress={() => setType(type === t.key ? undefined : t.key)} />
          ))}
          {LENGTHS.map((l) => (
            <Chip
              key={l.label}
              label={l.label}
              active={maxMinutes === l.value}
              onPress={() => setMaxMinutes(maxMinutes === l.value ? undefined : l.value)}
            />
          ))}
        </ScrollView>

        {!searching ? (
          <>
            {recentSearches.length > 0 ? (
              <View style={styles.block}>
                <View style={styles.blockHead}>
                  <AppText variant="h2">Recent</AppText>
                  <Pressable onPress={clearRecentSearches} hitSlop={10}>
                    <AppText variant="label" color={colors.teal}>
                      Clear
                    </AppText>
                  </Pressable>
                </View>
                <View style={styles.wrapRow}>
                  {recentSearches.map((term) => (
                    <Chip key={term} label={term} icon="time-outline" onPress={() => setQuery(term)} />
                  ))}
                </View>
              </View>
            ) : null}

            <View style={styles.block}>
              <AppText variant="h2" style={{ marginBottom: space.md }}>
                How do you feel?
              </AppText>
              <View style={styles.wrapRow}>
                {MOODS.map((m) => (
                  <Chip key={m.key} label={m.label} active={mood === m.key} onPress={() => setMood(mood === m.key ? undefined : m.key)} />
                ))}
              </View>
              {mood ? (
                <View style={{ marginTop: space.lg, gap: space.sm }}>
                  <AppText variant="caption" color={colors.slate}>
                    {byMood(mood).length} items for {mood}
                  </AppText>
                  {byMood(mood).slice(0, 4).map((item) => (
                    <AudioCard key={item.id} item={item} variant="list" onPress={() => openItem(item)} />
                  ))}
                </View>
              ) : null}
            </View>

            <View style={styles.block}>
              <AppText variant="h2" style={{ marginBottom: space.md }}>
                Categories
              </AppText>
              <View style={styles.grid}>
                {categories.map((cat) => {
                  const [from, to] = categoryColors[cat.slug] ?? categoryColors.default!;
                  return (
                    <Pressable
                      key={cat.slug}
                      onPress={() => router.push(`/category/${cat.slug}`)}
                      accessibilityRole="button"
                      accessibilityLabel={`${cat.name}: ${cat.blurb}`}
                      style={({ pressed }) => [{ width: (width - space.lg * 2 - space.md) / 2 }, pressed && { opacity: 0.85 }]}
                    >
                      <LinearGradient colors={[from, to]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tile}>
                        <Ionicons name={iconFor(cat.slug)} size={20} color={colors.white} />
                        <View>
                          <AppText variant="title" style={{ color: colors.white }}>
                            {cat.name}
                          </AppText>
                          <AppText variant="caption" style={{ color: 'rgba(255,255,255,0.78)' }} numberOfLines={2}>
                            {cat.blurb}
                          </AppText>
                        </View>
                      </LinearGradient>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </>
        ) : (
          <View style={styles.block}>
            <AppText variant="caption" color={colors.slate} style={{ marginBottom: space.sm }}>
              {results.length} {results.length === 1 ? 'result' : 'results'}
            </AppText>
            {results.length === 0 ? (
              <EmptyState icon="search" title="Nothing here yet" body="Try a shorter word, or clear the filters." />
            ) : (
              results.map((item) => <AudioCard key={item.id} item={item} variant="list" onPress={() => openItem(item)} />)
            )}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

function iconFor(slug: string): keyof typeof Ionicons.glyphMap {
  switch (slug) {
    case 'study':
      return 'book-outline';
    case 'gym':
      return 'barbell-outline';
    case 'confidence':
      return 'mic-outline';
    case 'business':
      return 'briefcase-outline';
    case 'calm':
      return 'moon-outline';
    default:
      return 'library-outline';
  }
}

const styles = StyleSheet.create({
  content: { paddingBottom: 190 },
  header: { paddingHorizontal: space.lg, paddingTop: space.sm, gap: 2, marginBottom: space.lg },
  searchField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginHorizontal: space.lg,
    paddingHorizontal: space.md,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  input: { flex: 1, color: colors.ink, fontFamily: fonts.regular, fontSize: 15, paddingVertical: 0 },
  filterRow: { paddingHorizontal: space.lg, gap: space.sm, paddingVertical: space.lg },
  block: { paddingHorizontal: space.lg, marginTop: space.md, marginBottom: space.lg },
  blockHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.md },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  tile: { height: 116, borderRadius: radius.md, padding: space.md, justifyContent: 'space-between' },
});
