import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { AppText } from './AppText';
import { categoryColors, fonts, radius } from '@/theme';
import { typeLabel } from '@/lib/format';
import type { AudioItem } from '@/data/types';

type Props = {
  item: AudioItem;
  size?: number;
  rounded?: number;
  showType?: boolean;
  showTitle?: boolean;
};

const MEDIA_BASE = (process.env.EXPO_PUBLIC_AUDIO_BASE ?? '').replace(/\/$/, '');

/** Uploads store `r2:covers/x.jpg`. Build the public link from the bucket base. */
function coverSource(coverUrl: string | undefined) {
  if (!coverUrl) return null;
  if (!coverUrl.startsWith('r2:')) return { uri: coverUrl };
  return MEDIA_BASE ? { uri: `${MEDIA_BASE}/${coverUrl.slice(3)}` } : null;
}

/**
 * A cover: the uploaded image when there is one, otherwise art drawn in code
 * from the category colour, with the title.
 */
export function Cover({ item, size = 148, rounded = radius.md, showType = true, showTitle = true }: Props) {
  const [from, to] = categoryColors[item.categorySlug] ?? categoryColors.default!;
  const source = coverSource(item.coverUrl);

  if (source) {
    return (
      <View style={[styles.wrap, { width: size, height: size, borderRadius: rounded }]}>
        <Image source={source} style={styles.image} contentFit="cover" transition={180} accessibilityIgnoresInvertColors />
        {showType ? (
          <View style={[styles.imageType, { padding: size * 0.07 }]}>
            <AppText variant="overline" style={{ fontSize: Math.max(8, size * 0.058), letterSpacing: 1.1, color: 'rgba(255,255,255,0.92)' }}>
              {typeLabel(item.type).toUpperCase()}
            </AppText>
          </View>
        ) : null}
      </View>
    );
  }

  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: rounded }]}>
      <LinearGradient colors={[from, to]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 100" pointerEvents="none">
        <Path d="M-10 74C10 52 26 92 48 68S80 46 110 70" stroke="rgba(255,255,255,0.22)" strokeWidth={2} fill="none" />
        <Path d="M-10 84C10 62 26 98 48 78S80 56 110 80" stroke="rgba(255,255,255,0.14)" strokeWidth={1.5} fill="none" />
        <Path d="M-10 64C10 42 26 82 48 58S80 36 110 60" stroke="rgba(255,255,255,0.1)" strokeWidth={1.5} fill="none" />
      </Svg>
      <View style={[styles.content, { padding: size * 0.09 }]}>
        {showType ? (
          <AppText variant="overline" style={{ fontSize: Math.max(8, size * 0.062), letterSpacing: 1.2, color: 'rgba(255,255,255,0.78)' }}>
            {typeLabel(item.type).toUpperCase()}
          </AppText>
        ) : (
          <View />
        )}
        {showTitle ? (
          <AppText
            numberOfLines={3}
            style={{
              fontFamily: fonts.bold,
              fontSize: Math.max(12, size * 0.125),
              lineHeight: Math.max(16, size * 0.155),
              letterSpacing: -0.3,
              color: '#FFFFFF',
            }}
          >
            {item.title}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { overflow: 'hidden', backgroundColor: '#1E293B' },
  image: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  imageType: { flex: 1, justifyContent: 'flex-start' },
  content: { flex: 1, justifyContent: 'space-between' },
});
