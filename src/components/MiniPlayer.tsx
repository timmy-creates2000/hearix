import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './AppText';
import { Cover } from './Cover';
import { colors, radius, space } from '@/theme';
import { creatorName } from '@/lib/catalog';
import { usePlayer } from '@/state/PlayerProvider';

export function MiniPlayer({ onOpen }: { onOpen: () => void }) {
  const { current, playing, toggle, position, duration } = usePlayer();
  if (!current) return null;
  const percent = duration > 0 ? Math.min(1, position / duration) : 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.bar}>
        <View style={styles.body}>
          <Pressable
            onPress={onOpen}
            accessibilityRole="button"
            accessibilityLabel={`Open player: ${current.title}`}
            style={({ pressed }) => [styles.openArea, pressed && { opacity: 0.8 }]}
          >
            <Cover item={current} size={42} rounded={radius.sm} showType={false} />
            <View style={{ flex: 1 }}>
              <AppText variant="label" numberOfLines={1}>
                {current.title}
              </AppText>
              <AppText variant="caption" color={colors.slate} numberOfLines={1}>
                {creatorName(current)}
              </AppText>
            </View>
          </Pressable>
          <Pressable
            onPress={toggle}
            accessibilityRole="button"
            accessibilityLabel={playing ? 'Pause' : 'Play'}
            hitSlop={12}
            style={styles.playButton}
          >
            <Ionicons name={playing ? 'pause' : 'play'} size={18} color={colors.navy} />
          </Pressable>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${percent * 100}%` }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: space.md, paddingBottom: space.sm },
  bar: {
    backgroundColor: colors.cardHi,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    overflow: 'hidden',
  },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.sm,
    paddingRight: space.md,
  },
  openArea: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md },
  playButton: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: { height: 2, backgroundColor: colors.line },
  fill: { height: 2, backgroundColor: colors.teal },
});
