import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/AppText';
import { AudioCard } from '@/components/AudioCard';
import { Logo } from '@/components/Logo';
import { CreatorAvatar } from '@/components/CreatorAvatar';
import { PromoCarousel } from '@/components/PromoCarousel';
import { Screen, SectionHeader, IconButton } from '@/components/ui';
import { colors, fonts, radius, space } from '@/theme';
import {
  creators,
  daily,
  editorPicks,
  forYou,
  getCategory,
  getItem,
  newest,
  playNow,
  series,
  slides,
  topSummaries,
  trending,
  type AudioItem,
  type PromoSlide,
  type Series,
} from '@/lib/catalog';
import { formatMinutes, greeting } from '@/lib/format';
import { useCatalog } from '@/state/CatalogProvider';
import { usePlayer } from '@/state/PlayerProvider';
import { useUser } from '@/state/UserProvider';

export default function HomeScreen() {
  const router = useRouter();
  useCatalog(); // Redraw when new rows land from Supabase.
  const { goals, streak, history, progressFor } = useUser();
  const { play } = usePlayer();

  const pick = playNow(goals);
  const continueItems = history
    .filter((id) => {
      const item = getItem(id);
      if (!item) return false;
      const pos = progressFor(id);
      return pos > 10 && pos < item.durationSec - 15;
    })
    .map((id) => getItem(id))
    .filter((i): i is AudioItem => Boolean(i))
    .slice(0, 8);

  const openItem = (item: AudioItem) => router.push(`/item/${item.id}`);

  const openSlide = (slide: PromoSlide) => {
    if (slide.actionType === 'category') router.push(`/category/${slide.actionValue}`);
    if (slide.actionType === 'item') router.push(`/item/${slide.actionValue}`);
    if (slide.actionType === 'paywall') router.push('/paywall');
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.brand}>
            <Logo size={30} />
            <AppText style={styles.brandWord}>Hearix</AppText>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.streak} accessibilityLabel={`${streak} day streak`}>
              <Ionicons name="flame" size={14} color={colors.gold} />
              <AppText variant="label">{streak}</AppText>
            </View>
            <IconButton name="person-circle-outline" size={24} label="Profile" onPress={() => router.push('/profile')} />
          </View>
        </View>

        <View style={styles.intro}>
          <AppText variant="caption" color={colors.slate}>
            {greeting()}
          </AppText>
          <AppText variant="display">What do you need right now?</AppText>
        </View>

        <Pressable
          onPress={() => {
            play(pick);
            router.push('/player');
          }}
          accessibilityRole="button"
          accessibilityLabel={`Play something for right now: ${pick.title}`}
          style={({ pressed }) => [styles.playNowWrap, pressed && { opacity: 0.9 }]}
        >
          <LinearGradient colors={['#2DD4BF', '#0F766E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.playNow}>
            <View style={styles.playNowTop}>
              <View style={styles.playIcon}>
                <Ionicons name="play" size={20} color={colors.navy} />
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="label" style={{ color: 'rgba(15,23,42,0.72)' }}>
                  PLAY SOMETHING FOR RIGHT NOW
                </AppText>
                <AppText variant="h2" style={{ color: colors.navy }} numberOfLines={1}>
                  {pick.title}
                </AppText>
              </View>
            </View>
            <View style={styles.playNowBottom}>
              <AppText variant="caption" style={{ color: 'rgba(15,23,42,0.72)' }}>
                {formatMinutes(pick.durationSec)} · {getCategory(pick.categorySlug)?.name}
              </AppText>
              <Ionicons name="arrow-forward" size={18} color={colors.navy} />
            </View>
          </LinearGradient>
        </Pressable>

        <View style={{ marginTop: space.xxl }}>
          <PromoCarousel slides={slides} onPress={openSlide} />
        </View>

        <SeriesRow onPress={(s) => router.push(`/series/${s.id}`)} />
        <Row title="Continue listening" items={continueItems} onPress={openItem} />
        <Row title="For you" items={forYou(goals, history).slice(0, 8)} onPress={openItem} />
        <Row title="Daily motivation" items={daily()} onPress={openItem} />
        <Row title="New releases" items={newest().slice(0, 8)} onPress={openItem} />
        <Row title="Top book summaries" items={topSummaries()} onPress={openItem} action="See all" onAction={() => router.push('/category/summaries')} />
        <Row title="Editor's picks" items={editorPicks()} onPress={openItem} />
        <Row title="Trending this week" items={trending()} onPress={openItem} />
        <CreatorsRow onPress={(id) => router.push(`/creator/${id}`)} />

        <View style={styles.footer}>
          <AppText variant="caption" color={colors.slateDim} align="center">
            Hearix is not a substitute for professional care. If you are in crisis, contact your local emergency number.
          </AppText>
          <AppText variant="caption" color={colors.slateDim} align="center" style={{ marginTop: space.sm }}>
            Voices are generated with AI. Scripts are checked by our editors.
          </AppText>
        </View>
      </ScrollView>
    </Screen>
  );
}

function Row({
  title,
  items,
  onPress,
  action,
  onAction,
}: {
  title: string;
  items: AudioItem[];
  onPress: (item: AudioItem) => void;
  action?: string;
  onAction?: () => void;
}) {
  if (items.length === 0) return null;
  return (
    <View style={styles.row}>
      <SectionHeader title={title} action={action} onPress={onAction} />
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: space.lg, gap: space.lg }}
        renderItem={({ item }) => <AudioCard item={item} onPress={() => onPress(item)} />}
      />
    </View>
  );
}

function SeriesRow({ onPress }: { onPress: (s: Series) => void }) {
  return (
    <View style={styles.row}>
      <SectionHeader title="Series" />
      <FlatList
        data={series}
        keyExtractor={(s) => s.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: space.lg, gap: space.lg }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => onPress(item)}
            accessibilityRole="button"
            accessibilityLabel={`${item.title}. ${item.subtitle}`}
            style={({ pressed }) => [{ width: 236 }, pressed && { opacity: 0.85 }]}
          >
            <LinearGradient colors={item.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.seriesCard}>
              <AppText variant="overline" style={{ color: 'rgba(255,255,255,0.72)' }}>
                SERIES
              </AppText>
              <AppText variant="h2" style={{ color: colors.white }} numberOfLines={2}>
                {item.title}
              </AppText>
              <AppText variant="caption" style={{ color: 'rgba(255,255,255,0.8)' }}>
                {item.itemIds.length} items
              </AppText>
            </LinearGradient>
          </Pressable>
        )}
      />
    </View>
  );
}

function CreatorsRow({ onPress }: { onPress: (id: string) => void }) {
  return (
    <View style={styles.row}>
      <SectionHeader title="Creators to follow" />
      <FlatList
        data={creators}
        keyExtractor={(c) => c.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: space.lg, gap: space.xl }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => onPress(item.id)}
            accessibilityRole="button"
            accessibilityLabel={`${item.name}. ${item.bio}`}
            style={({ pressed }) => [{ width: 112, alignItems: 'center', gap: 6 }, pressed && { opacity: 0.8 }]}
          >
            <CreatorAvatar name={item.name} size={72} />
            <AppText variant="label" align="center" numberOfLines={2}>
              {item.name}
            </AppText>
            <AppText variant="caption" color={colors.slate} align="center">
              {item.kind === 'house' ? 'House creator' : 'Partner'}
            </AppText>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 190 },
  seriesCard: { height: 138, borderRadius: radius.lg, padding: space.lg, justifyContent: 'space-between' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  brandWord: { fontFamily: fonts.bold, fontSize: 20, letterSpacing: -0.6, color: colors.white },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  intro: { paddingHorizontal: space.lg, marginTop: space.xl, marginBottom: space.lg, gap: 2 },
  playNowWrap: { marginHorizontal: space.lg },
  playNow: { borderRadius: radius.lg, padding: space.lg, gap: space.md },
  playNowTop: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  playIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(15,23,42,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playNowBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  row: { marginTop: space.xxxl },
  footer: { paddingHorizontal: space.xxl, marginTop: space.xxxl },
});
