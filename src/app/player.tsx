import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Cover } from '@/components/Cover';
import { SeekBar } from '@/components/SeekBar';
import { WaveLoader } from '@/components/WaveLoader';
import { IconButton, Sheet, Chip, EmptyState } from '@/components/ui';
import { creatorName } from '@/lib/catalog';
import { shareText } from '@/lib/share';
import { formatDuration, typeLabel } from '@/lib/format';
import { colors, radius, space } from '@/theme';
import { usePlayer } from '@/state/PlayerProvider';
import { useUser } from '@/state/UserProvider';

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const SLEEP = [15, 30, 45, 60];

export default function PlayerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { current, playing, buffering, position, duration, rate, sleepEndsAt, toggle, skip, seekTo, setRate, setSleepMinutes } =
    usePlayer();
  const { isFavorite, toggleFavorite } = useUser();
  const [speedOpen, setSpeedOpen] = useState(false);
  const [sleepOpen, setSleepOpen] = useState(false);
  const [scriptOpen, setScriptOpen] = useState(false);

  if (!current) {
    return (
      <View style={[styles.empty, { paddingTop: insets.top }]}>
        <EmptyState icon="musical-notes-outline" title="Nothing playing" body="Pick something from Home." />
        <Pressable onPress={() => router.back()} style={styles.doneButton} accessibilityRole="button">
          <AppText variant="label" color={colors.navy}>
            Back
          </AppText>
        </Pressable>
      </View>
    );
  }

  const favorited = isFavorite(current.id);
  const sleepLeft = sleepEndsAt ? Math.max(1, Math.round((sleepEndsAt - Date.now()) / 60000)) : null;

  return (
    <LinearGradient colors={['#16213A', colors.navy, '#0A1120']} style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <IconButton name="chevron-down" label="Close player" onPress={() => router.back()} />
        <AppText variant="overline" color={colors.slate}>
          NOW PLAYING
        </AppText>
        <IconButton
          name="share-social-outline"
          label="Share this item"
          onPress={() =>
            shareText(
              current.title,
              `${current.title} — ${creatorName(current)} on Hearix`,
              `https://hearix.app/item/${current.id}`,
            )
          }
        />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.coverWrap}>
          <Cover item={current} size={252} rounded={radius.xl} />
          {buffering ? (
            <View style={styles.buffering}>
              <WaveLoader width={54} />
            </View>
          ) : null}
        </View>

        <AppText variant="h1" align="center" numberOfLines={2} style={{ marginTop: space.xxl }}>
          {current.title}
        </AppText>
        <AppText variant="label" color={colors.teal} align="center" style={{ marginTop: 6 }}>
          {creatorName(current)}
        </AppText>
        <AppText variant="caption" color={colors.slate} align="center">
          {typeLabel(current.type)} · Voice generated with AI
        </AppText>

        <View style={styles.seekWrap}>
          <SeekBar position={position} duration={duration > 0 ? duration : current.durationSec} onSeek={seekTo} />
        </View>

        <View style={styles.controls}>
          <IconButton name="play-back" size={26} label="Back 15 seconds" onPress={() => skip(-15)} />
          <Pressable
            onPress={toggle}
            accessibilityRole="button"
            accessibilityLabel={playing ? 'Pause' : 'Play'}
            style={({ pressed }) => [styles.bigPlay, pressed && { opacity: 0.85 }]}
          >
            <Ionicons name={playing ? 'pause' : 'play'} size={30} color={colors.navy} />
          </Pressable>
          <IconButton name="play-forward" size={26} label="Forward 15 seconds" onPress={() => skip(15)} />
        </View>

        <View style={styles.tools}>
          <Pressable onPress={() => setSpeedOpen(true)} style={styles.tool} accessibilityRole="button" accessibilityLabel="Playback speed">
            <AppText variant="label" color={colors.ink}>
              {rate === 1 ? '1x' : `${rate}x`}
            </AppText>
            <AppText variant="caption" color={colors.slate}>
              Speed
            </AppText>
          </Pressable>
          <Pressable onPress={() => setSleepOpen(true)} style={styles.tool} accessibilityRole="button" accessibilityLabel="Sleep timer">
            <Ionicons name="moon-outline" size={18} color={sleepLeft ? colors.teal : colors.ink} />
            <AppText variant="caption" color={colors.slate}>
              {sleepLeft ? `${sleepLeft} min` : 'Sleep'}
            </AppText>
          </Pressable>
          <Pressable
            onPress={() => toggleFavorite(current.id)}
            style={styles.tool}
            accessibilityRole="button"
            accessibilityLabel={favorited ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Ionicons name={favorited ? 'heart' : 'heart-outline'} size={18} color={favorited ? colors.teal : colors.ink} />
            <AppText variant="caption" color={colors.slate}>
              Save
            </AppText>
          </Pressable>
          <Pressable onPress={() => setScriptOpen(true)} style={styles.tool} accessibilityRole="button" accessibilityLabel="Read the script">
            <Ionicons name="document-text-outline" size={18} color={colors.ink} />
            <AppText variant="caption" color={colors.slate}>
              Script
            </AppText>
          </Pressable>
        </View>

        {current.audioUrl === 'demo' ? (
          <AppText variant="caption" color={colors.slateDim} align="center" style={{ marginTop: space.xl }}>
            Demo clip. Real voice audio arrives with the content pipeline.
          </AppText>
        ) : null}
      </ScrollView>

      <Sheet visible={speedOpen} onClose={() => setSpeedOpen(false)} title="Playback speed">
        <View style={styles.chipWrap}>
          {SPEEDS.map((speed) => (
            <Chip
              key={speed}
              label={`${speed}x`}
              active={rate === speed}
              onPress={() => {
                setRate(speed);
                setSpeedOpen(false);
              }}
            />
          ))}
        </View>
      </Sheet>

      <Sheet visible={sleepOpen} onClose={() => setSleepOpen(false)} title="Sleep timer">
        <AppText variant="body" color={colors.slate} style={{ marginBottom: space.lg }}>
          Playback stops when the timer ends.
        </AppText>
        <View style={styles.chipWrap}>
          {SLEEP.map((minutes) => (
            <Chip
              key={minutes}
              label={`${minutes} min`}
              active={sleepLeft !== null && Math.abs(sleepLeft - minutes) < 1}
              onPress={() => {
                setSleepMinutes(minutes);
                setSleepOpen(false);
              }}
            />
          ))}
          <Chip
            label="Off"
            active={sleepLeft === null}
            onPress={() => {
              setSleepMinutes(null);
              setSleepOpen(false);
            }}
          />
        </View>
      </Sheet>

      <Sheet visible={scriptOpen} onClose={() => setScriptOpen(false)} title="Script">
        <ScrollView showsVerticalScrollIndicator={false}>
          <AppText variant="body" color={colors.slate}>
            {current.script}
          </AppText>
          {current.book ? (
            <View style={{ marginTop: space.xl }}>
              <AppText variant="h2" style={{ marginBottom: space.sm }}>
                Key points
              </AppText>
              {current.book.keyPoints.map((point, index) => (
                <AppText key={point} variant="body" color={colors.slate} style={{ marginBottom: 6 }}>
                  {index + 1}. {point}
                </AppText>
              ))}
            </View>
          ) : null}
          <AppText variant="caption" color={colors.slateDim} style={{ marginTop: space.xl }}>
            {formatDuration(duration)} · Voice generated with AI
          </AppText>
        </ScrollView>
      </Sheet>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  empty: { flex: 1, backgroundColor: colors.navy, justifyContent: 'center', alignItems: 'center', gap: space.lg },
  doneButton: { backgroundColor: colors.teal, paddingHorizontal: space.xxl, height: 44, borderRadius: radius.pill, justifyContent: 'center' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.sm },
  content: { paddingHorizontal: space.xl, paddingBottom: 40 },
  coverWrap: { alignItems: 'center', marginTop: space.lg },
  buffering: {
    position: 'absolute',
    bottom: 12,
    backgroundColor: colors.overlay,
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
  },
  seekWrap: { marginTop: space.xl },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xxl, marginTop: space.sm },
  bigPlay: {
    width: 76,
    height: 76,
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tools: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: space.xxl,
    paddingTop: space.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  tool: { alignItems: 'center', gap: 4, minWidth: 56, height: 48, justifyContent: 'center' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingBottom: space.xl },
});
