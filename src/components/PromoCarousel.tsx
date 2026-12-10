import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './AppText';
import { colors, radius, space } from '@/theme';
import type { PromoSlide } from '@/data/types';

type Props = {
  slides: PromoSlide[];
  onPress: (slide: PromoSlide) => void;
};

const GAP = space.md;

export function PromoCarousel({ slides, onPress }: Props) {
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(width - space.lg * 2, 560);
  const listRef = useRef<FlatList<PromoSlide>>(null);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = setInterval(() => {
      const next = (indexRef.current + 1) % slides.length;
      indexRef.current = next;
      setIndex(next);
      listRef.current?.scrollToOffset({ offset: next * (cardWidth + GAP), animated: true });
    }, 4500);
    return () => clearInterval(timer);
  }, [cardWidth, slides.length]);

  return (
    <View>
      <FlatList
        ref={listRef}
        data={slides}
        keyExtractor={(s) => s.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={cardWidth + GAP}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: space.lg, gap: GAP }}
        onMomentumScrollEnd={(event) => {
          const next = Math.round(event.nativeEvent.contentOffset.x / (cardWidth + GAP));
          indexRef.current = next;
          setIndex(next);
        }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => onPress(item)}
            accessibilityRole="button"
            accessibilityLabel={`${item.title}. ${item.subtitle}${item.kind === 'sponsored' ? '. Sponsored' : ''}`}
            style={({ pressed }) => [{ width: cardWidth }, pressed && { opacity: 0.85 }]}
          >
            <LinearGradient colors={item.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
              <View style={styles.topRow}>
                <View style={[styles.badge, item.kind === 'sponsored' && styles.badgeSponsored]}>
                  <AppText variant="overline" style={{ letterSpacing: 1.2 }} color={item.kind === 'sponsored' ? colors.navy : colors.ink}>
                    {item.kind === 'sponsored' ? 'SPONSORED' : 'FEATURED'}
                  </AppText>
                </View>
                <Ionicons name="arrow-forward" size={18} color="rgba(255,255,255,0.9)" />
              </View>
              <AppText variant="h1" style={styles.title}>
                {item.title}
              </AppText>
              <AppText variant="body" style={{ color: 'rgba(255,255,255,0.82)' }} numberOfLines={2}>
                {item.subtitle}
              </AppText>
              <View style={styles.ctaRow}>
                <AppText variant="label" style={{ color: colors.white }}>
                  {item.cta}
                </AppText>
                {item.sponsor ? (
                  <AppText variant="caption" style={{ color: 'rgba(255,255,255,0.7)' }}>
                    by {item.sponsor}
                  </AppText>
                ) : null}
              </View>
            </LinearGradient>
          </Pressable>
        )}
      />
      <View style={styles.dots}>
        {slides.map((s, i) => (
          <View key={s.id} style={[styles.dot, i === index && styles.dotActive]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 176,
    borderRadius: radius.lg,
    padding: space.xl,
    justifyContent: 'space-between',
    gap: space.sm,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  badgeSponsored: { backgroundColor: colors.gold },
  title: { color: colors.white, fontSize: 24, lineHeight: 30 },
  ctaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: space.md },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.line },
  dotActive: { backgroundColor: colors.teal, width: 18 },
});
