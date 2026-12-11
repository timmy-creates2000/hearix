import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/AppText';
import { AudioCard } from '@/components/AudioCard';
import { CreatorAvatar } from '@/components/CreatorAvatar';
import { EmptyState, IconButton } from '@/components/ui';
import { creatorItems, getCreator } from '@/lib/catalog';
import { colors, radius, space } from '@/theme';
import { useUser } from '@/state/UserProvider';
import { useCatalog } from '@/state/CatalogProvider';

export default function CreatorScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  useCatalog(); // Redraw when new rows land from Supabase.
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isFollowing, toggleFollow } = useUser();
  const creator = id ? getCreator(id) : undefined;

  if (!creator) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <EmptyState icon="person-outline" title="Creator not found" body="This profile may have moved." />
      </View>
    );
  }

  const list = creatorItems(creator.id);
  const following = isFollowing(creator.id);
  const plays = list.reduce((sum, item) => sum + item.playCount, 0);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <IconButton name="chevron-back" label="Go back" onPress={() => router.back()} />
        <AppText variant="overline" color={colors.slate}>
          CREATOR
        </AppText>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.identity}>
          <CreatorAvatar name={creator.name} size={84} />
          <AppText variant="h1" align="center" style={{ marginTop: space.md }}>
            {creator.name}
          </AppText>
          <View style={styles.badges}>
            <View style={styles.badge}>
              <Ionicons name="sparkles-outline" size={12} color={colors.teal} />
              <AppText variant="caption" color={colors.teal}>
                {creator.isPersona ? 'AI voice persona' : 'Partner'}
              </AppText>
            </View>
            <View style={styles.badge}>
              <Ionicons name="headset-outline" size={12} color={colors.slate} />
              <AppText variant="caption" color={colors.slate}>
                {list.length} items
              </AppText>
            </View>
            <View style={styles.badge}>
              <Ionicons name="play-outline" size={12} color={colors.slate} />
              <AppText variant="caption" color={colors.slate}>
                {Math.round(plays / 1000)}k plays
              </AppText>
            </View>
          </View>
          <AppText variant="body" color={colors.slate} align="center" style={{ marginTop: space.md }}>
            {creator.bio}
          </AppText>

          <Pressable
            onPress={() => toggleFollow(creator.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: following }}
            accessibilityLabel={following ? `Unfollow ${creator.name}` : `Follow ${creator.name}`}
            style={({ pressed }) => [styles.follow, following && styles.following, pressed && { opacity: 0.85 }]}
          >
            <Ionicons name={following ? 'checkmark' : 'add'} size={18} color={following ? colors.teal : colors.navy} />
            <AppText variant="label" color={following ? colors.teal : colors.navy}>
              {following ? 'Following' : 'Follow'}
            </AppText>
          </Pressable>
          {following ? (
            <AppText variant="caption" color={colors.slateDim} style={{ marginTop: space.sm }}>
              You will get a note when {creator.name} posts.
            </AppText>
          ) : null}
        </View>

        <View style={styles.list}>
          <AppText variant="h2" style={{ marginBottom: space.sm }}>
            Audio by {creator.name}
          </AppText>
          {list.map((item) => (
            <AudioCard key={item.id} item={item} variant="list" onPress={() => router.push(`/item/${item.id}`)} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.navy },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.sm },
  content: { paddingBottom: space.xxxl },
  identity: { alignItems: 'center', paddingHorizontal: space.xl, paddingTop: space.lg },
  badges: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.sm, marginTop: space.md },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    height: 28,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  follow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 44,
    paddingHorizontal: space.xxl,
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
    marginTop: space.lg,
  },
  following: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.teal },
  list: { paddingHorizontal: space.lg, marginTop: space.xxl },
});
