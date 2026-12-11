import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/AppText';
import { AudioCard } from '@/components/AudioCard';
import { Screen, EmptyState, IconButton } from '@/components/ui';
import { getItem, type AudioItem } from '@/lib/catalog';
import { colors, fonts, radius, space } from '@/theme';
import { useUser } from '@/state/UserProvider';
import { useCatalog } from '@/state/CatalogProvider';

type Tab = 'favorites' | 'playlists' | 'history';

export default function LibraryScreen() {
  const router = useRouter();
  useCatalog(); // Redraw when new rows land from Supabase.
  const { favorites, playlists, history, progressFor, createPlaylist, addToPlaylist } = useUser();
  const [tab, setTab] = useState<Tab>('favorites');
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [openPlaylist, setOpenPlaylist] = useState<string | null>(null);

  const open = (item: AudioItem) => router.push(`/item/${item.id}`);
  const favItems = favorites.map(getItem).filter((i): i is AudioItem => Boolean(i));
  const historyItems = history.map(getItem).filter((i): i is AudioItem => Boolean(i));

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <AppText variant="h1">Library</AppText>
          <AppText variant="body" color={colors.slate}>
            Saved, made, and played.
          </AppText>
        </View>

        <View style={styles.segment}>
          {(['favorites', 'playlists', 'history'] as Tab[]).map((key) => (
            <Pressable
              key={key}
              onPress={() => setTab(key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === key }}
              style={[styles.segmentItem, tab === key && styles.segmentItemActive]}
            >
              <AppText variant="label" color={tab === key ? colors.navy : colors.slate}>
                {key === 'favorites' ? 'Favorites' : key === 'playlists' ? 'Playlists' : 'History'}
              </AppText>
            </Pressable>
          ))}
        </View>

        {tab === 'favorites' ? (
          favItems.length === 0 ? (
            <EmptyState icon="heart-outline" title="No favorites yet" body="Tap the heart on any item. It will wait here." />
          ) : (
            <View style={styles.list}>
              {favItems.map((item) => (
                <AudioCard key={item.id} item={item} variant="list" onPress={() => open(item)} />
              ))}
            </View>
          )
        ) : null}

        {tab === 'playlists' ? (
          <View style={styles.list}>
            <Pressable onPress={() => setCreating(true)} style={styles.newPlaylist} accessibilityRole="button">
              <View style={styles.newPlaylistIcon}>
                <Ionicons name="add" size={20} color={colors.teal} />
              </View>
              <AppText variant="title">New playlist</AppText>
            </Pressable>
            {playlists.length === 0 ? (
              <EmptyState icon="albums-outline" title="No playlists yet" body="Group a few voices for a workout, a commute, or a hard week." />
            ) : (
              playlists.map((playlist) => {
                const playlistItems = playlist.itemIds.map(getItem).filter((i): i is AudioItem => Boolean(i));
                const expanded = openPlaylist === playlist.id;
                return (
                  <View key={playlist.id} style={styles.playlist}>
                    <Pressable
                      onPress={() => setOpenPlaylist(expanded ? null : playlist.id)}
                      style={styles.playlistHead}
                      accessibilityRole="button"
                      accessibilityState={{ expanded }}
                    >
                      <View style={styles.playlistIcon}>
                        <Ionicons name="albums" size={18} color={colors.teal} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <AppText variant="title">{playlist.name}</AppText>
                        <AppText variant="caption" color={colors.slate}>
                          {playlist.itemIds.length} {playlist.itemIds.length === 1 ? 'item' : 'items'}
                        </AppText>
                      </View>
                      <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color={colors.slateDim} />
                    </Pressable>
                    {expanded ? (
                      playlistItems.length === 0 ? (
                        <AppText variant="caption" color={colors.slate} style={{ paddingVertical: space.sm }}>
                          Empty. Open an item and choose “Add to playlist”.
                        </AppText>
                      ) : (
                        playlistItems.map((item) => (
                          <AudioCard key={item.id} item={item} variant="list" onPress={() => open(item)} />
                        ))
                      )
                    ) : null}
                  </View>
                );
              })
            )}
          </View>
        ) : null}

        {tab === 'history' ? (
          historyItems.length === 0 ? (
            <EmptyState icon="time-outline" title="Nothing played yet" body="What you listen to shows up here, with your place kept." />
          ) : (
            <View style={styles.list}>
              {historyItems.map((item) => (
                <AudioCard key={item.id} item={item} variant="list" progress={progressFor(item.id)} onPress={() => open(item)} />
              ))}
            </View>
          )
        ) : null}
      </ScrollView>

      <Modal visible={creating} transparent animationType="fade" onRequestClose={() => setCreating(false)}>
        <Pressable style={styles.backdrop} onPress={() => setCreating(false)} />
        <View style={styles.dialog}>
          <AppText variant="h2">New playlist</AppText>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Name, for example: Morning study"
            placeholderTextColor={colors.slateDim}
            style={styles.dialogInput}
            autoFocus
            accessibilityLabel="Playlist name"
          />
          <View style={styles.dialogActions}>
            <Pressable onPress={() => setCreating(false)} style={styles.dialogGhost} accessibilityRole="button">
              <AppText variant="label">Cancel</AppText>
            </Pressable>
            <Pressable
              onPress={() => {
                const clean = name.trim();
                if (clean.length === 0) return;
                createPlaylist(clean);
                setName('');
                setCreating(false);
              }}
              style={[styles.dialogPrimary, name.trim().length === 0 && { opacity: 0.4 }]}
              disabled={name.trim().length === 0}
              accessibilityRole="button"
            >
              <AppText variant="label" color={colors.navy}>
                Create
              </AppText>
            </Pressable>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 190 },
  header: { paddingHorizontal: space.lg, paddingTop: space.sm, gap: 2, marginBottom: space.lg },
  segment: {
    flexDirection: 'row',
    marginHorizontal: space.lg,
    padding: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  segmentItem: { flex: 1, height: 36, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  segmentItemActive: { backgroundColor: colors.teal },
  list: { paddingHorizontal: space.lg, marginTop: space.lg, gap: space.xs },
  newPlaylist: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.md,
    marginBottom: space.sm,
  },
  newPlaylistIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playlist: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line, paddingBottom: space.sm },
  playlistHead: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md, minHeight: 56 },
  playlistIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: 'rgba(45,212,191,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.overlay },
  dialog: {
    position: 'absolute',
    left: space.xl,
    right: space.xl,
    top: '35%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: space.xl,
    gap: space.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  dialogInput: {
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.navy,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: space.md,
    color: colors.ink,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
  dialogActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: space.sm },
  dialogGhost: { paddingHorizontal: space.lg, height: 44, justifyContent: 'center' },
  dialogPrimary: {
    paddingHorizontal: space.xl,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
    justifyContent: 'center',
  },
});
