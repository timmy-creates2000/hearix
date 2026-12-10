import { Text, type TextProps } from 'react-native';
import { colors, textStyles, type TextVariant } from '@/theme';

type Props = TextProps & {
  variant?: TextVariant;
  color?: string;
  align?: 'left' | 'center' | 'right';
};

export function AppText({ variant = 'body', color = colors.ink, align, style, ...rest }: Props) {
  return (
    <Text
      {...rest}
      style={[textStyles[variant], { color, textAlign: align }, style]}
      maxFontSizeMultiplier={1.6}
    />
  );
}
