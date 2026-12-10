import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/AppText';
import { colors, radius, space } from '@/theme';
import type { VoiceTone } from '@/data/types';
import { useUser } from '@/state/UserProvider';

const TONES: { key: VoiceTone; label: string; body: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'calm', label: 'Calm', body: 'Slow, low, steady', icon: 'leaf-outline' },
  { key: 'warm', label: 'Warm', body: 'Close and friendly', icon: 'sunny-outline' },
  { key: 'energetic', label: 'Energetic', body: 'Bright and quick', icon: 'flash-outline' },
  { key: 'direct', label: 'Direct', body: 'Short and plain', icon: 'arrow-forward-outline' },
];

export default function VoiceScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { voiceTone, setVoiceTone, finishOnboarding } = useUser();

  return (
    <View style={[styles.root, { paddingTop: insets.top + 12 }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppText variant="overline" color={colors.slate}>
          ONE MORE THING
        </AppText>
        <AppText variant="display" style={{ marginTop: space.md }}>
          How should it sound?
        </AppText>
        <AppText variant="body" color={colors.slate} style={{ marginTop: space.sm }}>
          You can change this later in Profile.
        </AppText>

        <View style={styles.list}>
          {TONES.map((tone) => {
            const active = voiceTone === tone.key;
            return (
              <Pressable
                key={tone.key}
                onPress={() => setVoiceTone(tone.key)}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [styles.option, active && styles.optionActive, pressed && { opacity: 0.85 }]}
              >
                <View style={[styles.icon, active && styles.iconActive]}>
                  <Ionicons name={tone.icon} size={20} color={active ? colors.navy : colors.teal} />
                </View>
                <View style={{ flex: 1 }}>
                  <AppText variant="title">{tone.label}</AppText>
                  <AppText variant="caption" color={colors.slate}>
                    {tone.body}
                  </AppText>
                </View>
                <Ionicons name={active ? 'radio-button-on' : 'radio-button-off'} size={20} color={active ? colors.teal : colors.slateDim} />
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={() => {
            finishOnboarding();
            router.replace('/home');
          }}
          accessibilityRole="button"
          style={({ pressed }) => [styles.primary, pressed && { opacity: 0.9 }]}
        >
          <AppText variant="label" color={colors.navy}>
            Start listening
          </AppText>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.navy },
  content: { padding: space.xl, paddingBottom: space.xxxl },
  list: { gap: space.sm, marginTop: space.xxl },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    minHeight: 68,
  },
  optionActive: { borderColor: colors.teal, backgroundColor: 'rgba(45,212,191,0.08)' },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: 'rgba(45,212,191,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconActive: { backgroundColor: colors.teal },
  primary: {
    marginTop: space.xxxl,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
