import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/AppText';
import { Cover } from '@/components/Cover';
import { IconButton, EmptyState, Sheet } from '@/components/ui';
import { creatorName, getCategory, getCreator, getItem, trending, type AudioItem } from '@/lib/catalog';
import { shareText } from '@/lib/share';
import { formatMinutes, typeLabel } from '@/lib/format';
import { colors, radius, space } from '@/theme';
import { usePlayer } from '@/state/PlayerProvider';
import { useUser } from '@/state/UserProvider';
import { useCatalog } from '@/state/CatalogProvider';

export default function ItemScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  useCatalog(); // Redraw when new rows land from Supabase.
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const item = id ? getItem(id) : undefined;
  const { play } = usePlayer();
  const { isFavorite, toggleFavorite, progressFor, playlists, addToPlaylist, createPlaylist } = useUser();
  const [playlistOpen, setPlaylistOpen] = useState(false);
  const [shared, setShared] = useState<string | null>(null);

  if (!item) {
    return (
      <View style={styles.missing}>
        <EmptyState icon="alert-circle-outline" title="Item not found" body="It may have been removed." />
      </View>
    );
  }

  const creator = getCreator(item.creatorId);
  const category = getCategory(item.categorySlug);
  const favorited = isFavorite(item.id);
  const related = trending()
    .filter((i) => i.id !== item.id && i.categorySlug === item.categorySlug)
    .slice(0, 4);

  return (
    <View style={{ flex: 1, backgroundColor: colors.navy, paddingTop: insets.top }}>
      <View style={styles.topBar}>
        <IconButton name="chevron-back" label="Go back" onPress={() => router.back()} />
        <AppText variant="label" color={colors.slate}>
          {category?.name ?? 'Hearix'}
        </AppText>
        <IconButton
          name={favorited ? 'heart' : 'heart-outline'}
          label={favorited ? 'Remove from favorites' : 'Add to favorites'}
          color={favorited ? colors.teal : colors.ink}
          onPress={() => toggleFavorite(item.id)}
        />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.coverWrap}>
          <Cover item={item} size={220} rounded={radius.lg} />
        </View>

        <AppText variant="h1" align="center">
          {item.title}
        </AppText>
        <Pressable onPress={() => router.push(`/creator/${item.creatorId}`)} accessibilityRole="button">
          <AppText variant="label" color={colors.teal} align="center" style={{ marginTop: 6 }}>
            {creator?.name ?? 'Hearix Studio'}
            {creator?.isPersona ? ' · AI voice' : ''}
          </AppText>
        </Pressable>
        <AppText variant="caption" color={colors.slate} align="center">
          {formatMinutes(item.durationSec)} · {typeLabel(item.type)}
          {item.access === 'premium' ? ' · Premium' : ''}
        </AppText>

        <View style={styles.actions}>
          <Pressable
            onPress={() => {
              play(item, progressFor(item.id) > 10 ? progressFor(item.id) : undefined);
              router.push('/player');
            }}
            accessibilityRole="button"
            accessibilityLabel={`Play ${item.title}`}
            style={({ pressed }) => [styles.playButton, pressed && { opacity: 0.85 }]}
          >
            <Ionicons name="play" size={20} color={colors.navy} />
            <AppText variant="label" color={colors.navy}>
              {progressFor(item.id) > 10 ? 'Continue' : 'Play'}
            </AppText>
          </Pressable>
          <IconButton name="albums-outline" label="Add to playlist" bg={colors.card} border onPress={() => setPlaylistOpen(true)} />
          <IconButton
            name="share-social-outline"
            label="Share"
            bg={colors.card}
            border
            onPress={async () => {
              const result = await shareText(
                item.title,
                `${item.title} — ${creatorName(item)} on Hearix`,
                `https://hearix.app/item/${item.id}`,
              );
              setShared(result === 'copied' ? 'Link copied to the clipboard.' : result === 'shared' ? 'Shared.' : null);
            }}
          />
        </View>

        {shared ? (
          <AppText variant="caption" color={colors.teal} align="center" style={{ marginTop: space.md }}>
            {shared}
          </AppText>
        ) : null}

        {item.access === 'premium' ? (
          <View style={styles.premiumNote}>
            <Ionicons name="lock-closed" size={14} color={colors.gold} />
            <AppText variant="caption" color={colors.slate} style={{ flex: 1 }}>
              Premium item. Playback works in this demo build. Payments come in a later build.
            </AppText>
            <Pressable onPress={() => router.push('/paywall')} accessibilityRole="button" hitSlop={8}>
              <AppText variant="caption" color={colors.teal}>
                See plans
              </AppText>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.block}>
          <AppText variant="h2" style={{ marginBottom: space.sm }}>
            About
          </AppText>
          <AppText variant="body" color={colors.slate}>
            {item.description}
          </AppText>
        </View>

        {item.book ? (
          <View style={styles.block}>
            <AppText variant="h2" style={{ marginBottom: space.sm }}>
              Key points
            </AppText>
            {item.book.keyPoints.map((point, index) => (
              <View key={point} style={styles.point}>
                <AppText variant="label" color={colors.teal}>
                  {String(index + 1).padStart(2, '0')}
                </AppText>
                <AppText variant="body" color={colors.slate} style={{ flex: 1 }}>
                  {point}
                </AppText>
              </View>
            ))}
            <View style={styles.bookRow}>
              <AppText variant="caption" color={colors.slate}>
                {item.book.title} by {item.book.author}
              </AppText>
              <AppText variant="caption" color={colors.teal}>
                Buy the book
              </AppText>
            </View>
          </View>
        ) : null}

        <View style={styles.block}>
          <AppText variant="h2" style={{ marginBottom: space.sm }}>
            Script
          </AppText>
          <AppText variant="body" color={colors.slate}>
            {item.script}
          </AppText>
          <AppText variant="caption" color={colors.slateDim} style={{ marginTop: space.md }}>
            Voice generated with AI. Script checked by our editors.
          </AppText>
        </View>

        {related.length > 0 ? (
          <View style={styles.block}>
            <AppText variant="h2" style={{ marginBottom: space.md }}>
              More in {category?.name}
            </AppText>
            {related.map((rel: AudioItem) => (
              <Pressable
                key={rel.id}
                onPress={() => router.push(`/item/${rel.id}`)}
                style={styles.relatedRow}
                accessibilityRole="button"
              >
                <Cover item={rel} size={48} rounded={radius.sm} showType={false} showTitle={false} />
                <View style={{ flex: 1 }}>
                  <AppText variant="label" numberOfLines={1}>
                    {rel.title}
                  </AppText>
                  <AppText variant="caption" color={colors.slate}>
                    {creatorName(rel)} · {formatMinutes(rel.durationSec)}
                  </AppText>
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.slateDim} />
              </Pressable>
            ))}
          </View>
        ) : null}

        <View style={{ height: space.xxxl }} />
      </ScrollView>

      <Sheet visible={playlistOpen} onClose={() => setPlaylistOpen(false)} title="Add to playlist">
        {playlists.length === 0 ? (
          <AppText variant="body" color={colors.slate} style={{ marginBottom: space.lg }}>
            No playlists yet. Create one now.
          </AppText>
        ) : (
          playlists.map((playlist) => (
            <Pressable
              key={playlist.id}
              onPress={() => {
                addToPlaylist(playlist.id, item.id);
                setPlaylistOpen(false);
              }}
              style={styles.playlistRow}
              accessibilityRole="button"
            >
              <Ionicons name="albums-outline" size={18} color={colors.teal} />
              <AppText variant="body" style={{ flex: 1 }}>
                {playlist.name}
              </AppText>
              <AppText variant="caption" color={colors.slate}>
                {playlist.itemIds.length}
              </AppText>
            </Pressable>
          ))
        )}
        <Pressable
          onPress={() => {
            const id2 = createPlaylist(`Playlist ${playlists.length + 1}`);
            addToPlaylist(id2, item.id);
            setPlaylistOpen(false);
          }}
          style={[styles.playlistRow, { marginTop: space.sm }]}
          accessibilityRole="button"
        >
          <Ionicons name="add" size={18} color={colors.teal} />
          <AppText variant="label" color={colors.teal}>
            New playlist with this item
          </AppText>
        </Pressable>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  missing: { flex: 1, backgroundColor: colors.navy, justifyContent: 'center' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.sm,
  },
  content: { paddingHorizontal: space.lg, paddingTop: space.md },
  coverWrap: { alignItems: 'center', marginBottom: space.xl },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    marginTop: space.xl,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 48,
    paddingHorizontal: space.xxl,
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
  },
  premiumNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginTop: space.lg,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: 'rgba(251,191,36,0.08)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(251,191,36,0.35)',
  },
  block: { marginTop: space.xxl },
  point: { flexDirection: 'row', gap: space.md, paddingVertical: 6 },
  bookRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: space.md,
    paddingTop: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  relatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
  },
  playlistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 52,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
});
