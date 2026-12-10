import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/AppText';
import { Logo } from '@/components/Logo';
import { IconButton, Sheet } from '@/components/ui';
import { colors, radius, space } from '@/theme';

const FEATURES = [
  'Every book summary, full length',
  'Offline downloads',
  'No ads, ever',
  'Early access to new series',
];

const PLANS = [
  { id: 'yearly', label: 'Yearly', price: '$39.99', per: 'per year', note: '7 days free, then $39.99 a year', best: true },
  { id: 'monthly', label: 'Monthly', price: '$4.99', per: 'per month', note: 'Cancel any time' },
  { id: 'weekly', label: 'Weekly', price: '$1.99', per: 'per week', note: 'For a short push' },
];

export default function PaywallScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [plan, setPlan] = useState('yearly');
  const [noteOpen, setNoteOpen] = useState(false);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <IconButton name="close" label="Close" onPress={() => router.back()} />
        <AppText variant="overline" color={colors.slate}>
          HEARIX PREMIUM
        </AppText>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Logo size={64} />
          <AppText variant="display" align="center" style={{ marginTop: space.lg }}>
            Listen without limits
          </AppText>
          <AppText variant="body" color={colors.slate} align="center">
            One subscription. Every voice, every summary, no ads.
          </AppText>
        </View>

        <View style={styles.features}>
          {FEATURES.map((feature) => (
            <View key={feature} style={styles.feature}>
              <View style={styles.featureIcon}>
                <Ionicons name="checkmark" size={14} color={colors.navy} />
              </View>
              <AppText variant="body" style={{ flex: 1 }}>
                {feature}
              </AppText>
            </View>
          ))}
        </View>

        <View style={styles.plans}>
          {PLANS.map((option) => {
            const active = plan === option.id;
            return (
              <Pressable
                key={option.id}
                onPress={() => setPlan(option.id)}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                aria-checked={active}
                accessibilityLabel={`${option.label}, ${option.price} ${option.per}`}
                style={({ pressed }) => [styles.plan, active && styles.planActive, pressed && { opacity: 0.9 }]}
              >
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                    <AppText variant="title">{option.label}</AppText>
                    {option.best ? (
                      <View style={styles.best}>
                        <AppText variant="overline" style={{ fontSize: 9, letterSpacing: 1 }} color={colors.navy}>
                          BEST VALUE
                        </AppText>
                      </View>
                    ) : null}
                  </View>
                  <AppText variant="caption" color={colors.slate}>
                    {option.note}
                  </AppText>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <AppText variant="title">{option.price}</AppText>
                  <AppText variant="caption" color={colors.slate}>
                    {option.per}
                  </AppText>
                </View>
                <Ionicons
                  name={active ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={active ? colors.teal : colors.slateDim}
                />
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={() => setNoteOpen(true)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.cta, pressed && { opacity: 0.9 }]}
        >
          <AppText variant="label" color={colors.navy}>
            Start 7-day free trial
          </AppText>
        </Pressable>

        <Pressable onPress={() => setNoteOpen(true)} style={styles.restore} accessibilityRole="button">
          <AppText variant="caption" color={colors.slate}>
            Restore purchases
          </AppText>
        </Pressable>

        <AppText variant="caption" color={colors.slateDim} align="center" style={{ marginTop: space.lg }}>
          Example prices. The store price appears at checkout. Cancel any time in Google Play. Billing is not connected
          in this build.
        </AppText>
        <View style={{ height: space.xxxl }} />
      </ScrollView>

      <Sheet visible={noteOpen} onClose={() => setNoteOpen(false)} title="Billing is not connected">
        <AppText variant="body" color={colors.slate} style={{ marginBottom: space.xl }}>
          This build has no store connection yet. When Google Play Billing and RevenueCat are added, this button starts
          the trial and unlocks premium on your account.
        </AppText>
        <Pressable onPress={() => setNoteOpen(false)} style={styles.sheetButton} accessibilityRole="button">
          <AppText variant="label" color={colors.navy}>
            Got it
          </AppText>
        </Pressable>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.navy },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.sm },
  content: { paddingHorizontal: space.xl },
  hero: { alignItems: 'center', marginTop: space.lg },
  features: { gap: space.md, marginTop: space.xxl },
  feature: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  featureIcon: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plans: { gap: space.sm, marginTop: space.xxl },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  planActive: { borderColor: colors.teal, backgroundColor: 'rgba(45,212,191,0.08)' },
  best: { backgroundColor: colors.teal, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill },
  cta: {
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: space.xxl,
  },
  restore: { alignItems: 'center', paddingVertical: space.lg },
  sheetButton: {
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
