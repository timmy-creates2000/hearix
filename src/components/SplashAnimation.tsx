import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { AppText } from './AppText';
import { colors, fonts, space } from '@/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const BAND_LENGTH = 132;
const WAVE_LENGTH = 58;

type Props = {
  size?: number;
  onDone: () => void;
};

/**
 * The Hearix intro, about 2.6 s: legs rise, headband draws, cups pop,
 * wave draws and pulses, then the wordmark rises.
 * With reduced motion on, it shows the finished logo and moves on quickly.
 */
export function SplashAnimation({ size = 138, onDone }: Props) {
  const u = size / 100;
  const reduceMotion = useReducedMotion();
  const leg1 = useSharedValue(0);
  const leg2 = useSharedValue(0);
  const band = useSharedValue(0);
  const cup1 = useSharedValue(0);
  const cup2 = useSharedValue(0);
  const wave = useSharedValue(0);
  const pulse = useSharedValue(1);
  const word = useSharedValue(0);
  const tag = useSharedValue(0);
  const done = useRef(false);

  useEffect(() => {
    const finish = (delay: number) => {
      const timer = setTimeout(() => {
        if (!done.current) {
          done.current = true;
          onDone();
        }
      }, delay);
      return timer;
    };

    if (reduceMotion) {
      leg1.value = 1;
      leg2.value = 1;
      band.value = 1;
      cup1.value = 1;
      cup2.value = 1;
      wave.value = 1;
      word.value = 1;
      tag.value = 1;
      const timer = finish(500);
      return () => clearTimeout(timer);
    }

    const ease = Easing.bezier(0.2, 0.8, 0.2, 1);
    leg1.value = withTiming(1, { duration: 520, easing: ease });
    leg2.value = withDelay(120, withTiming(1, { duration: 520, easing: ease }));
    band.value = withDelay(540, withTiming(1, { duration: 760, easing: Easing.bezier(0.5, 0, 0.2, 1) }));
    cup1.value = withDelay(1180, withTiming(1, { duration: 420, easing: Easing.bezier(0.3, 1.6, 0.5, 1) }));
    cup2.value = withDelay(1280, withTiming(1, { duration: 420, easing: Easing.bezier(0.3, 1.6, 0.5, 1) }));
    wave.value = withDelay(1540, withTiming(1, { duration: 640, easing: Easing.out(Easing.ease) }));
    pulse.value = withDelay(
      2200,
      withRepeat(withTiming(1.16, { duration: 760, easing: Easing.inOut(Easing.ease) }), -1, true),
    );
    word.value = withDelay(1980, withTiming(1, { duration: 520, easing: Easing.out(Easing.ease) }));
    tag.value = withDelay(2200, withTiming(1, { duration: 520, easing: Easing.out(Easing.ease) }));

    const timer = finish(2700);
    return () => clearTimeout(timer);
  }, []);

  const leg1Style = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - leg1.value) * 26 * u }, { scaleY: leg1.value }],
  }));
  const leg2Style = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - leg2.value) * 26 * u }, { scaleY: leg2.value }],
  }));
  const cup1Style = useAnimatedStyle(() => ({ transform: [{ scale: cup1.value }] }));
  const cup2Style = useAnimatedStyle(() => ({ transform: [{ scale: cup2.value }] }));
  const waveStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: pulse.value }] }));
  const wordStyle = useAnimatedStyle(() => ({ opacity: word.value, transform: [{ translateY: (1 - word.value) * 10 }] }));
  const tagStyle = useAnimatedStyle(() => ({ opacity: tag.value, transform: [{ translateY: (1 - tag.value) * 8 }] }));

  const bandProps = useAnimatedProps(() => ({ strokeDashoffset: BAND_LENGTH * (1 - band.value) }));
  const waveProps = useAnimatedProps(() => ({ strokeDashoffset: WAVE_LENGTH * (1 - wave.value) }));

  return (
    <View style={styles.root}>
      <View style={{ width: size, height: size * 0.92 }}>
        <Animated.View
          style={[
            { position: 'absolute', left: 26 * u, top: 32 * u, width: 10 * u, height: 52 * u, borderRadius: 5 * u, backgroundColor: colors.white },
            leg1Style,
          ]}
        />
        <Animated.View
          style={[
            { position: 'absolute', left: 64 * u, top: 32 * u, width: 10 * u, height: 52 * u, borderRadius: 5 * u, backgroundColor: colors.white },
            leg2Style,
          ]}
        />
        <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 92">
          <AnimatedPath
            d="M15 47C15 0 85 0 85 47"
            stroke={colors.teal}
            strokeWidth={7}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={[BAND_LENGTH, BAND_LENGTH]}
            animatedProps={bandProps}
          />
        </Svg>
        <Animated.View
          style={[
            { position: 'absolute', left: 8 * u, top: 46 * u, width: 14 * u, height: 18 * u, borderRadius: 6 * u, backgroundColor: colors.white },
            cup1Style,
          ]}
        />
        <Animated.View
          style={[
            { position: 'absolute', left: 78 * u, top: 46 * u, width: 14 * u, height: 18 * u, borderRadius: 6 * u, backgroundColor: colors.white },
            cup2Style,
          ]}
        />
        <Animated.View style={[{ position: 'absolute', left: 30 * u, top: 43 * u, width: 40 * u, height: 30 * u }, waveStyle]}>
          <Svg width={40 * u} height={30 * u} viewBox="30 43 40 30">
            <AnimatedPath
              d="M36 58C42 46 47 46 50 58S58 70 64 58"
              stroke={colors.teal}
              strokeWidth={6}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={[WAVE_LENGTH, WAVE_LENGTH]}
              animatedProps={waveProps}
            />
          </Svg>
        </Animated.View>
      </View>

      <Animated.View style={[{ marginTop: space.lg }, wordStyle]}>
        <AppText style={styles.word}>Hearix</AppText>
      </Animated.View>
      <Animated.View style={tagStyle}>
        <AppText variant="overline" color={colors.slate} style={{ letterSpacing: 3 }}>
          VOICES THAT MOVE YOU
        </AppText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.navy },
  word: {
    fontFamily: fonts.bold,
    fontSize: 44,
    lineHeight: 52,
    letterSpacing: -1.4,
    color: colors.white,
    textAlign: 'center',
  },
});
