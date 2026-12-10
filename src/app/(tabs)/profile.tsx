import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/AppText';
import { Logo } from '@/components/Logo';
import { Screen, Chip, IconButton, SettingRow, Sheet } from '@/components/ui';
import { colors, fonts, radius, space } from '@/theme';
import { formatMinutes, weekdayShort } from '@/lib/format';
import { useAuth } from '@/state/AuthProvider';
import { useUser } from '@/state/UserProvider';

const REMINDERS = ['07:00', '08:30', '12:30', '19:00', '21:30'];
const TONES = [
  { key: 'calm', label: 'Calm' },
  { key: 'warm', label: 'Warm' },
  { key: 'energetic', label: 'Energetic' },
  { key: 'direct', label: 'Direct' },
] as const;

export default function ProfileScreen() {
  const router = useRouter();
  const { streak, streakDays, days, reminder, setReminder, voiceTone, setVoiceTone, goals, follows } = useUser();
  const { user, signOut, loading: accountLoading } = useAuth();
  const [reminderOpen, setReminderOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [downloadsOpen, setDownloadsOpen] = useState(false);

  const totalSeconds = Object.values(days).reduce((sum, s) => sum + s, 0);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <AppText variant="h1">Profile</AppText>
          <IconButton name="settings-outline" label="Settings" onPress={() => router.push('/settings')} />
        </View>

        <View style={styles.identity}>
          <View style={styles.avatar}>
            <Logo size={34} />
          </View>
          <View style={{ flex: 1 }}>
            <AppText variant="title" numberOfLines={1}>
              {user?.email ?? 'Guest listener'}
            </AppText>
            <AppText variant="caption" color={colors.slate}>
              {user ? 'Progress is saved on this device.' : 'Sign in to keep your progress on every device'}
            </AppText>
          </View>
          {accountLoading ? null : (
            <Pressable
              onPress={() => (user ? void signOut() : router.push('/sign-in'))}
              accessibilityRole="button"
              style={({ pressed }) => [styles.accountButton, user && styles.accountButtonQuiet, pressed && { opacity: 0.7 }]}
            >
              <AppText variant="label" color={user ? colors.ink : colors.navy}>
                {user ? 'Sign out' : 'Sign in'}
              </AppText>
            </Pressable>
          )}
        </View>

        <View style={styles.streakCard}>
          <View style={styles.streakTop}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="flame" size={20} color={colors.gold} />
              <AppText variant="h2">{streak} day streak</AppText>
            </View>
            <AppText variant="caption" color={colors.slate}>
              2 min a day counts
            </AppText>
          </View>
          <View style={styles.streakDays}>
            {streakDays.map((day, i) => (
              <View key={day.key} style={styles.streakDay}>
                <View style={[styles.streakDot, day.active && styles.streakDotActive]}>
                  {day.active ? <Ionicons name="checkmark" size={14} color={colors.navy} /> : null}
                </View>
                <AppText variant="caption" color={colors.slateDim}>
                  {weekdayShort(day.key)}
                </AppText>
                <AppText variant="caption" color={colors.slateDim} style={{ fontSize: 9 }}>
                  {i === streakDays.length - 1 ? 'today' : ''}
                </AppText>
              </View>
            ))}
          </View>
          <View style={styles.streakStats}>
            <Stat label="Listened" value={formatMinutes(totalSeconds)} />
            <Stat label="Goals" value={goals.length > 0 ? goals.map(cap).join(', ') : 'Not set'} />
          </View>
        </View>

        <View style={styles.group}>
          <AppText variant="overline" color={colors.slate} style={styles.groupTitle}>
            LISTENING
          </AppText>
          <SettingRow icon="notifications-outline" title="Daily reminder" value={reminder ?? 'Off'} onPress={() => setReminderOpen(true)} />
          <SettingRow icon="mic-outline" title="Preferred voice" value={cap(voiceTone)} onPress={() => setVoiceOpen(true)} />
          <SettingRow icon="download-outline" title="Downloads" value="Premium" onPress={() => setDownloadsOpen(true)} />
          <SettingRow icon="card-outline" title="Hearix Premium" value="See plans" onPress={() => router.push('/paywall')} />
          <SettingRow icon="people-outline" title="Following" value={String(follows.length)} onPress={() => router.push('/settings')} last />
        </View>

        <View style={styles.group}>
          <AppText variant="overline" color={colors.slate} style={styles.groupTitle}>
            ABOUT
          </AppText>
          <SettingRow icon="shield-checkmark-outline" title="Privacy and data" onPress={() => router.push('/settings')} />
          <SettingRow icon="document-text-outline" title="Terms and safety" onPress={() => router.push('/settings')} />
          <SettingRow icon="help-circle-outline" title="Help and contact" onPress={() => router.push('/settings')} />
          <SettingRow icon="information-circle-outline" title="About Hearix" onPress={() => setAboutOpen(true)} last />
        </View>

        <View style={styles.note}>
          <AppText variant="caption" color={colors.slateDim} align="center">
            Hearix is not a substitute for professional help. If you are in crisis, contact your local emergency number.
          </AppText>
          <AppText variant="caption" color={colors.slateDim} align="center" style={{ marginTop: space.sm }}>
            Version 1.0.0 · Voices generated with AI
          </AppText>
        </View>
      </ScrollView>

      <Sheet visible={reminderOpen} onClose={() => setReminderOpen(false)} title="Daily reminder">
        <AppText variant="body" color={colors.slate} style={{ marginBottom: space.lg }}>
          One gentle nudge a day. You can turn it off any time.
        </AppText>
        <View style={styles.chipWrap}>
          {REMINDERS.map((time) => (
            <Chip key={time} label={time} active={reminder === time} onPress={() => setReminder(reminder === time ? null : time)} />
          ))}
          <Chip label="Off" active={reminder === null} onPress={() => setReminder(null)} />
        </View>
      </Sheet>

      <Sheet visible={voiceOpen} onClose={() => setVoiceOpen(false)} title="Preferred voice">
        <AppText variant="body" color={colors.slate} style={{ marginBottom: space.lg }}>
          We use this to pick the voice for your “right now” message.
        </AppText>
        <View style={styles.chipWrap}>
          {TONES.map((tone) => (
            <Chip key={tone.key} label={tone.label} active={voiceTone === tone.key} onPress={() => setVoiceTone(tone.key)} />
          ))}
        </View>
      </Sheet>

      <Sheet visible={downloadsOpen} onClose={() => setDownloadsOpen(false)} title="Downloads">
        <AppText variant="body" color={colors.slate}>
          Downloads need the Android build. They arrive in the next build, with premium access. This web preview cannot
          store audio files.
        </AppText>
      </Sheet>

      <Sheet visible={aboutOpen} onClose={() => setAboutOpen(false)} title="About Hearix">
        <AppText variant="body" color={colors.slate}>
          Hearix plays short spoken messages for study, training, interviews, business, and calm moments. Scripts are
          written and checked by editors. Voices are generated with AI. We do not clone real people.
        </AppText>
        <AppText variant="body" color={colors.slate} style={{ marginTop: space.md }}>
          This is a demo build. Accounts, payments, and downloads are not connected yet.
        </AppText>
      </Sheet>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1 }}>
      <AppText variant="caption" color={colors.slate}>
        {label}
      </AppText>
      <AppText variant="title" numberOfLines={1}>
        {value}
      </AppText>
    </View>
  );
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const styles = StyleSheet.create({
  content: { paddingBottom: 190 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
  },
  identity: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, marginTop: space.lg },
  accountButton: {
    paddingHorizontal: space.lg,
    height: 38,
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountButtonQuiet: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.line },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakCard: {
    margin: space.lg,
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    gap: space.lg,
  },
  streakTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  streakDays: { flexDirection: 'row', justifyContent: 'space-between' },
  streakDay: { alignItems: 'center', gap: 6, flex: 1 },
  streakDot: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakDotActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  streakStats: { flexDirection: 'row', gap: space.lg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, paddingTop: space.md },
  group: { marginHorizontal: space.lg, marginBottom: space.xl },
  groupTitle: { marginBottom: space.sm },
  note: { paddingHorizontal: space.xxl, paddingVertical: space.xl },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingBottom: space.xl },
});
