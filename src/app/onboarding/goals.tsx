import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/AppText';
import { Logo } from '@/components/Logo';
import { colors, radius, space } from '@/theme';
import type { Goal } from '@/data/types';
import { useUser } from '@/state/UserProvider';

const GOALS: { key: Goal; label: string; body: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'study', label: 'Study', body: 'Focus, exams, deadlines', icon: 'book-outline' },
  { key: 'gym', label: 'Gym', body: 'Training and energy', icon: 'barbell-outline' },
  { key: 'confidence', label: 'Confidence', body: 'Interviews and hard talks', icon: 'mic-outline' },
  { key: 'business', label: 'Business', body: 'Starting and building', icon: 'briefcase-outline' },
  { key: 'calm', label: 'Calm', body: 'Breathe, rest, sleep', icon: 'moon-outline' },
];

export default function GoalsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { goals, setGoals, finishOnboarding } = useUser();
  const [selected, setSelected] = useState<Goal[]>(goals);

  const toggle = (goal: Goal) => {
    if (selected.includes(goal)) {
      setSelected(selected.filter((g) => g !== goal));
      return;
    }
    if (selected.length >= 3) return;
    setSelected([...selected, goal]);
  };

  const canContinue = selected.length >= 2;

  return (
    <View style={[styles.root, { paddingTop: insets.top + 12 }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.brandRow}>
          <Logo size={28} />
          <AppText variant="overline" color={colors.slate}>
            WELCOME TO HEARIX
          </AppText>
        </View>

        <AppText variant="display" style={{ marginTop: space.xl }}>
          What are you working on?
        </AppText>
        <AppText variant="body" color={colors.slate} style={{ marginTop: space.sm }}>
          Pick 2 or 3. We use this to choose your “right now” message.
        </AppText>

        <View style={styles.list}>
          {GOALS.map((goal) => {
            const active = selected.includes(goal.key);
            return (
              <Pressable
                key={goal.key}
                onPress={() => toggle(goal.key)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: active }}
                accessibilityLabel={`${goal.label}: ${goal.body}`}
                style={({ pressed }) => [styles.option, active && styles.optionActive, pressed && { opacity: 0.85 }]}
              >
                <View style={[styles.icon, active && styles.iconActive]}>
                  <Ionicons name={goal.icon} size={20} color={active ? colors.navy : colors.teal} />
                </View>
                <View style={{ flex: 1 }}>
                  <AppText variant="title">{goal.label}</AppText>
                  <AppText variant="caption" color={colors.slate}>
                    {goal.body}
                  </AppText>
                </View>
                <View style={[styles.check, active && styles.checkActive]}>
                  {active ? <Ionicons name="checkmark" size={14} color={colors.navy} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={() => {
            setGoals(selected);
            router.push('/onboarding/voice');
          }}
          disabled={!canContinue}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canContinue }}
          style={({ pressed }) => [styles.primary, !canContinue && styles.primaryDisabled, pressed && { opacity: 0.9 }]}
        >
          <AppText variant="label" color={colors.navy}>
            Continue
          </AppText>
        </Pressable>
        <Pressable onPress={() => { finishOnboarding(); router.replace('/home'); }} style={styles.skip} accessibilityRole="button">
          <AppText variant="caption" color={colors.slate}>
            Skip for now
          </AppText>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.navy },
  content: { padding: space.xl, paddingBottom: space.xxxl },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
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
    minHeight: 72,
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
  check: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  primary: {
    marginTop: space.xxl,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryDisabled: { opacity: 0.35 },
  skip: { alignItems: 'center', paddingVertical: space.lg },
});
