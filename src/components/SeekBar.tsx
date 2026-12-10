import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { colors, radius } from '@/theme';
import { formatDuration } from '@/lib/format';

type Props = {
  position: number;
  duration: number;
  onSeek: (seconds: number) => void;
  accent?: string;
};

export function SeekBar({ position, duration, onSeek, accent = colors.teal }: Props) {
  const [width, setWidth] = useState(0);
  const [dragX, setDragX] = useState<number | null>(null);
  const safeDuration = duration > 0 ? duration : 0;
  const ratio = safeDuration > 0 ? Math.min(1, Math.max(0, (dragX ?? position) / safeDuration)) : 0;
  const shown = dragX ?? position;

  return (
    <View>
      <Pressable
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        onPress={(event) => {
          if (width <= 0 || safeDuration <= 0) return;
          const x = event.nativeEvent.locationX;
          onSeek((x / width) * safeDuration);
        }}
        onPressIn={(event) => {
          if (width <= 0 || safeDuration <= 0) return;
          setDragX(Math.min(safeDuration, Math.max(0, (event.nativeEvent.locationX / width) * safeDuration)));
        }}
        onPressOut={() => {
          if (dragX !== null) onSeek(dragX);
          setDragX(null);
        }}
        accessibilityRole="adjustable"
        accessibilityLabel="Playback position"
        accessibilityValue={{ min: 0, max: Math.round(safeDuration), now: Math.round(shown) }}
        style={styles.touchArea}
      >
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${ratio * 100}%`, backgroundColor: accent }]} />
          <View style={[styles.knob, { left: `${ratio * 100}%`, backgroundColor: accent }]} />
        </View>
      </Pressable>
      <View style={styles.times}>
        <AppText variant="caption" color={colors.slate}>
          {formatDuration(shown)}
        </AppText>
        <AppText variant="caption" color={colors.slate}>
          {safeDuration > 0 ? `-${formatDuration(safeDuration - shown)}` : '--:--'}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  touchArea: { paddingVertical: 14, justifyContent: 'center' },
  track: { height: 4, borderRadius: 2, backgroundColor: colors.line },
  fill: { height: 4, borderRadius: 2 },
  knob: {
    position: 'absolute',
    top: -5,
    width: 14,
    height: 14,
    borderRadius: radius.pill,
    marginLeft: -7,
  },
  times: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -6 },
});
