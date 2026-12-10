import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText } from './AppText';
import { creatorInitials } from '@/lib/catalog';
import { colors, fonts, radius } from '@/theme';

const PALETTES: [string, string][] = [
  ['#2DD4BF', '#0F766E'],
  ['#6366F1', '#312E81'],
  ['#EC4899', '#831843'],
  ['#F59E0B', '#92400E'],
];

export function CreatorAvatar({ name, size = 56 }: { name: string; size?: number }) {
  const palette = PALETTES[name.length % PALETTES.length] ?? PALETTES[0]!;
  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: size / 2 }]}>
      <LinearGradient colors={palette} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <AppText
        style={{
          fontFamily: fonts.bold,
          fontSize: size * 0.34,
          lineHeight: size * 0.42,
          color: colors.white,
          letterSpacing: -0.5,
        }}
      >
        {creatorInitials(name)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: radius.pill },
});
