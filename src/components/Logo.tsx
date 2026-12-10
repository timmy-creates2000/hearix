import Svg, { Path, Rect } from 'react-native-svg';
import { colors } from '@/theme';

type Props = {
  size?: number;
  /** Teal parts: headband and wave. */
  accent?: string;
  /** Legs and cups. */
  ink?: string;
};

/**
 * Hearix mark: a headset around the letter H, with a sound wave as the crossbar.
 * Drawn from the brand SVG (viewBox 0 0 100 92).
 */
export function Logo({ size = 48, accent = colors.teal, ink = colors.white }: Props) {
  return (
    <Svg width={size} height={size * 0.92} viewBox="0 0 100 92" accessibilityLabel="Hearix logo">
      <Rect x={26} y={32} width={10} height={52} rx={5} fill={ink} />
      <Rect x={64} y={32} width={10} height={52} rx={5} fill={ink} />
      <Path d="M15 47C15 0 85 0 85 47" stroke={accent} strokeWidth={7} fill="none" strokeLinecap="round" />
      <Rect x={8} y={46} width={14} height={18} rx={6} fill={ink} />
      <Rect x={78} y={46} width={14} height={18} rx={6} fill={ink} />
      <Path
        d="M36 58C42 46 47 46 50 58S58 70 64 58"
        stroke={accent}
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
    </Svg>
  );
}
