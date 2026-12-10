import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './AppText';
import { Cover } from './Cover';
import { colors, fonts, radius, space } from '@/theme';
import { creatorName } from '@/lib/catalog';
import { formatMinutes, typeLabel } from '@/lib/format';
import type { AudioItem } from '@/data/types';

type Props = {
  item: AudioItem;
  onPress: () => void;
  variant?: 'row' | 'list';
  progress?: number;
};

export function AudioCard({ item, onPress, variant = 'row', progress }: Props) {
  const creator = creatorName(item);
  const meta = `${formatMinutes(item.durationSec)} · ${typeLabel(item.type)}`;
  const percent = progress ? Math.min(1, progress / item.durationSec) : 0;

  if (variant === 'list') {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${item.title} by ${creator}, ${meta}${item.access === 'premium' ? ', premium' : ''}`}
        style={({ pressed }) => [styles.listRow, pressed && { opacity: 0.7 }]}
      >
        <Cover item={item} size={64} rounded={radius.sm} showType={false} showTitle={false} />
        <View style={styles.listText}>
          <AppText variant="title" numberOfLines={1}>
            {item.title}
          </AppText>
          <AppText variant="caption" color={colors.slate} numberOfLines={1}>
            {creator} · {meta}
          </AppText>
          {percent > 0.02 ? (
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${percent * 100}%` }]} />
            </View>
          ) : null}
        </View>
        {item.access === 'premium' ? <Ionicons name="lock-closed" size={15} color={colors.gold} /> : null}
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${item.title} by ${creator}, ${meta}${item.access === 'premium' ? ', premium' : ''}`}
      style={({ pressed }) => [styles.rowCard, pressed && { opacity: 0.75 }]}
    >
      <View>
        <Cover item={item} size={156} />
        {item.access === 'premium' ? (
          <View style={styles.lockBadge}>
            <Ionicons name="lock-closed" size={12} color={colors.navy} />
          </View>
        ) : null}
      </View>
      <AppText variant="title" numberOfLines={2} style={styles.rowTitle}>
        {item.title}
      </AppText>
      <AppText variant="caption" color={colors.slate} numberOfLines={1}>
        {creator}
      </AppText>
      <AppText variant="caption" color={colors.slateDim} numberOfLines={1}>
        {meta}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  rowCard: { width: 156, gap: 4 },
  rowTitle: { marginTop: space.sm, fontFamily: fonts.semibold },
  lockBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
  },
  listText: { flex: 1, gap: 2 },
  progressTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.line,
    marginTop: 6,
    overflow: 'hidden',
  },
  progressFill: { height: 3, backgroundColor: colors.teal },
});
