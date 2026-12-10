import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { colors } from '@/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Loading loop: only the wave moves. Used while audio buffers or a message generates. */
export function WaveLoader({ width = 60, color = colors.teal }: { width?: number; color?: string }) {
  const reduceMotion = useReducedMotion();
  const pulse = useSharedValue(1);
  const draw = useSharedValue(0);

  useEffect(() => {
    draw.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.ease) });
    if (!reduceMotion) {
      pulse.value = withRepeat(withTiming(1.4, { duration: 700, easing: Easing.inOut(Easing.ease) }), -1, true);
    }
  }, []);

  const props = useAnimatedProps(() => ({ strokeDashoffset: 60 * (1 - draw.value) }));
  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: pulse.value }] }));

  return (
    <View accessible accessibilityLabel="Loading" style={{ height: width * 0.5, width, justifyContent: 'center' }}>
      <Animated.View style={style}>
        <Svg width={width} height={width * 0.5} viewBox="30 43 40 30">
          <AnimatedPath
            d="M36 58C42 46 47 46 50 58S58 70 64 58"
            stroke={color}
            strokeWidth={6}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={[60, 60]}
            animatedProps={props}
          />
        </Svg>
      </Animated.View>
    </View>
  );
}
