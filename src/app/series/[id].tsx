import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/AppText';
import { Cover } from '@/components/Cover';
import { EmptyState, IconButton } from '@/components/ui';
import { getSeries, seriesItems } from '@/lib/catalog';
import { formatMinutes } from '@/lib/format';
import { colors, radius, space } from '@/theme';
import { usePlayer } from '@/state/PlayerProvider';
import { useUser } from '@/state/UserProvider';
import { useCatalog } from '@/state/CatalogProvider';

export default function SeriesScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  useCatalog(); // Redraw when new rows land from Supabase.
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { progressFor } = useUser();
  const { play } = usePlayer();
  const series = id ? getSeries(id) : undefined;

  if (!series) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <EmptyState icon="albums-outline" title="Series not found" body="This series may have ended." />
      </View>
    );
  }

  const list = seriesItems(series);
  const done = list.filter((item) => progressFor(item.id) >= item.durationSec - 15).length;
  const percent = list.length > 0 ? done / list.length : 0;
  const next = list.find((item) => progressFor(item.id) < item.durationSec - 15) ?? list[0];
  const totalMinutes = Math.round(list.reduce((sum, item) => sum + item.durationSec, 0) / 60);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <IconButton name="chevron-back" label="Go back" onPress={() => router.back()} />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={series.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <AppText variant="overline" style={{ color: 'rgba(255,255,255,0.72)' }}>
            SERIES
          </AppText>
          <AppText variant="h1" style={{ color: colors.white }}>
            {series.title}
          </AppText>
          <AppText variant="body" style={{ color: 'rgba(255,255,255,0.85)' }}>
            {series.subtitle}
          </AppText>
          <View style={styles.heroMeta}>
            <AppText variant="caption" style={{ color: 'rgba(255,255,255,0.8)' }}>
              {list.length} items · {totalMinutes} min
            </AppText>
            <AppText variant="caption" style={{ color: 'rgba(255,255,255,0.8)' }}>
              {done} of {list.length} done
            </AppText>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${percent * 100}%` }]} />
          </View>
        </LinearGradient>

        {next ? (
          <Pressable
            onPress={() => {
              play(next);
              router.push('/player');
            }}
            accessibilityRole="button"
            accessibilityLabel={`Play next in series: ${next.title}`}
            style={({ pressed }) => [styles.playNext, pressed && { opacity: 0.85 }]}
          >
            <Ionicons name="play" size={18} color={colors.navy} />
            <View style={{ flex: 1 }}>
              <AppText variant="label" color={colors.navy}>
                {done === 0 ? 'Start the series' : 'Continue the series'}
              </AppText>
              <AppText variant="caption" style={{ color: 'rgba(15,23,42,0.7)' }} numberOfLines={1}>
                {next.title}
              </AppText>
            </View>
            <AppText variant="caption" style={{ color: 'rgba(15,23,42,0.7)' }}>
              {formatMinutes(next.durationSec)}
            </AppText>
          </Pressable>
        ) : null}

        <View style={styles.list}>
          {list.map((item, index) => {
            const finished = progressFor(item.id) >= item.durationSec - 15;
            return (
              <Pressable
                key={item.id}
                onPress={() => router.push(`/item/${item.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`${index + 1}. ${item.title}${finished ? ', finished' : ''}`}
                style={({ pressed }) => [styles.row, pressed && { opacity: 0.75 }]}
              >
                <View style={[styles.number, finished && styles.numberDone]}>
                  {finished ? (
                    <Ionicons name="checkmark" size={14} color={colors.navy} />
                  ) : (
                    <AppText variant="label" color={colors.slate}>
                      {index + 1}
                    </AppText>
                  )}
                </View>
                <Cover item={item} size={52} rounded={radius.sm} showType={false} showTitle={false} />
                <View style={{ flex: 1 }}>
                  <AppText variant="label" numberOfLines={1}>
                    {item.title}
                  </AppText>
                  <AppText variant="caption" color={colors.slate}>
                    {formatMinutes(item.durationSec)} · {item.access === 'premium' ? 'Premium' : 'Free'}
                  </AppText>
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.slateDim} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.navy },
  topBar: { paddingHorizontal: space.sm },
  content: { paddingBottom: space.xxxl },
  hero: { margin: space.lg, borderRadius: radius.lg, padding: space.xl, gap: 6 },
  heroMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: space.md },
  progressTrack: { height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.25)', overflow: 'hidden', marginTop: 6 },
  progressFill: { height: 4, backgroundColor: colors.white },
  playNext: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginHorizontal: space.lg,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.teal,
  },
  list: { paddingHorizontal: space.lg, marginTop: space.xl, gap: space.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  number: {
    width: 26,
    height: 26,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberDone: { backgroundColor: colors.teal, borderColor: colors.teal },
});
