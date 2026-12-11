import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText } from '@/components/AppText';
import { AudioCard } from '@/components/AudioCard';
import { IconButton, EmptyState } from '@/components/ui';
import { byCategory, getCategory, type AudioItem } from '@/lib/catalog';
import { categoryColors, colors, radius, space } from '@/theme';
import { useCatalog } from '@/state/CatalogProvider';

export default function CategoryScreen() {
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  useCatalog(); // Redraw when new rows land from Supabase.
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const category = slug ? getCategory(slug) : undefined;
  const list = slug ? byCategory(slug as AudioItem['categorySlug']) : [];
  const [from, to] = category ? categoryColors[category.slug] ?? categoryColors.default! : categoryColors.default!;

  return (
    <View style={{ flex: 1, backgroundColor: colors.navy, paddingTop: insets.top }}>
      <View style={styles.topBar}>
        <IconButton name="chevron-back" label="Go back" onPress={() => router.back()} />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={[from, to]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <AppText variant="overline" style={{ color: 'rgba(255,255,255,0.7)' }}>
            CATEGORY
          </AppText>
          <AppText variant="h1" style={{ color: colors.white }}>
            {category?.name ?? 'Not found'}
          </AppText>
          <AppText variant="body" style={{ color: 'rgba(255,255,255,0.82)' }}>
            {category?.blurb ?? ''}
          </AppText>
        </LinearGradient>

        <View style={styles.list}>
          {list.length === 0 ? (
            <EmptyState icon="albums-outline" title="Nothing here yet" body="New audio lands every week." />
          ) : (
            list.map((item) => (
              <AudioCard key={item.id} item={item} variant="list" onPress={() => router.push(`/item/${item.id}`)} />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { paddingHorizontal: space.sm },
  content: { paddingBottom: space.xxxl },
  hero: {
    margin: space.lg,
    borderRadius: radius.lg,
    padding: space.xl,
    gap: 6,
    minHeight: 148,
    justifyContent: 'flex-end',
  },
  list: { paddingHorizontal: space.lg, gap: space.xs },
});
