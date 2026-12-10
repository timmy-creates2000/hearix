import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/AppText';
import { Chip, IconButton, SettingRow, Sheet } from '@/components/ui';
import { colors, radius, space } from '@/theme';
import { useUser } from '@/state/UserProvider';

const REMINDERS = ['07:00', '08:30', '12:30', '19:00', '21:30'];
const TONES = [
  { key: 'calm', label: 'Calm' },
  { key: 'warm', label: 'Warm' },
  { key: 'energetic', label: 'Energetic' },
  { key: 'direct', label: 'Direct' },
] as const;
const QUALITY = [
  { key: 'standard', label: 'Standard', note: '64 kbps, smaller files' },
  { key: 'high', label: 'High', note: '96 kbps, better sound' },
] as const;

type SheetKey = 'reminder' | 'voice' | 'quality' | 'privacy' | 'delete' | 'terms' | null;

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { reminder, setReminder, voiceTone, setVoiceTone, prefs, setPrefs } = useUser();
  const [sheet, setSheet] = useState<SheetKey>(null);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <IconButton name="chevron-back" label="Go back" onPress={() => router.back()} />
        <AppText variant="h2">Settings</AppText>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppText variant="overline" color={colors.slate} style={styles.groupTitle}>
          NOTIFICATIONS
        </AppText>
        <View style={styles.group}>
          <SettingRow icon="alarm-outline" title="Daily reminder" value={reminder ?? 'Off'} onPress={() => setSheet('reminder')} />
          <View style={styles.switchRow}>
            <View style={styles.switchText}>
              <AppText variant="body">New releases</AppText>
              <AppText variant="caption" color={colors.slate}>
                A note when new audio lands
              </AppText>
            </View>
            <Switch
              value={prefs.newReleases}
              onValueChange={(value) => setPrefs({ newReleases: value })}
              trackColor={{ false: colors.line, true: colors.tealDeep }}
              thumbColor={prefs.newReleases ? colors.teal : colors.slate}
              accessibilityLabel="New release notifications"
            />
          </View>
          <View style={[styles.switchRow, { borderBottomWidth: 0 }]}>
            <View style={styles.switchText}>
              <AppText variant="body">Creator posts</AppText>
              <AppText variant="caption" color={colors.slate}>
                Only from creators you follow
              </AppText>
            </View>
            <Switch
              value={prefs.creatorPosts}
              onValueChange={(value) => setPrefs({ creatorPosts: value })}
              trackColor={{ false: colors.line, true: colors.tealDeep }}
              thumbColor={prefs.creatorPosts ? colors.teal : colors.slate}
              accessibilityLabel="Creator post notifications"
            />
          </View>
        </View>

        <AppText variant="overline" color={colors.slate} style={styles.groupTitle}>
          PLAYBACK
        </AppText>
        <View style={styles.group}>
          <SettingRow icon="mic-outline" title="Preferred voice" value={cap(voiceTone)} onPress={() => setSheet('voice')} />
          <SettingRow icon="download-outline" title="Download quality" value={cap(prefs.downloadQuality)} onPress={() => setSheet('quality')} last />
        </View>

        <AppText variant="overline" color={colors.slate} style={styles.groupTitle}>
          ACCOUNT
        </AppText>
        <View style={styles.group}>
          <SettingRow icon="card-outline" title="Hearix Premium" value="See plans" onPress={() => router.push('/paywall')} />
          <SettingRow icon="shield-checkmark-outline" title="Privacy and data" onPress={() => setSheet('privacy')} />
          <SettingRow icon="document-text-outline" title="Terms and safety" onPress={() => setSheet('terms')} />
          <SettingRow icon="trash-outline" title="Delete account" onPress={() => setSheet('delete')} last />
        </View>

        <AppText variant="overline" color={colors.slate} style={styles.groupTitle}>
          HELP
        </AppText>
        <View style={styles.group}>
          <SettingRow
            icon="mail-outline"
            title="Contact us"
            value="hello@hearix.app"
            onPress={() => Linking.openURL('mailto:hello@hearix.app').catch(() => undefined)}
          />
          <SettingRow icon="flag-outline" title="Report a problem" onPress={() => setSheet('privacy')} last />
        </View>

        <View style={styles.footer}>
          <AppText variant="caption" color={colors.slateDim} align="center">
            Hearix 1.0.0 · Demo build
          </AppText>
          <AppText variant="caption" color={colors.slateDim} align="center" style={{ marginTop: space.sm }}>
            Hearix is not a substitute for professional help. If you are in crisis, contact your local emergency number.
          </AppText>
        </View>
      </ScrollView>

      <Sheet visible={sheet === 'reminder'} onClose={() => setSheet(null)} title="Daily reminder">
        <AppText variant="body" color={colors.slate} style={{ marginBottom: space.lg }}>
          One gentle nudge a day. You can turn it off any time.
        </AppText>
        <View style={styles.chipWrap}>
          {REMINDERS.map((time) => (
            <Chip key={time} label={time} active={reminder === time} onPress={() => setReminder(reminder === time ? null : time)} />
          ))}
          <Chip label="Off" active={reminder === null} onPress={() => setReminder(null)} />
        </View>
        <AppText variant="caption" color={colors.slateDim}>
          Reminders arrive after the notification service is connected.
        </AppText>
      </Sheet>

      <Sheet visible={sheet === 'voice'} onClose={() => setSheet(null)} title="Preferred voice">
        <AppText variant="body" color={colors.slate} style={{ marginBottom: space.lg }}>
          We use this to pick the voice for your “right now” message.
        </AppText>
        <View style={styles.chipWrap}>
          {TONES.map((tone) => (
            <Chip key={tone.key} label={tone.label} active={voiceTone === tone.key} onPress={() => setVoiceTone(tone.key)} />
          ))}
        </View>
      </Sheet>

      <Sheet visible={sheet === 'quality'} onClose={() => setSheet(null)} title="Download quality">
        <View style={{ gap: space.sm, paddingBottom: space.xl }}>
          {QUALITY.map((option) => (
            <Pressable
              key={option.key}
              onPress={() => setPrefs({ downloadQuality: option.key })}
              accessibilityRole="radio"
              accessibilityState={{ checked: prefs.downloadQuality === option.key }}
              aria-checked={prefs.downloadQuality === option.key}
              style={[styles.option, prefs.downloadQuality === option.key && styles.optionActive]}
            >
              <View style={{ flex: 1 }}>
                <AppText variant="title">{option.label}</AppText>
                <AppText variant="caption" color={colors.slate}>
                  {option.note}
                </AppText>
              </View>
              <Ionicons
                name={prefs.downloadQuality === option.key ? 'radio-button-on' : 'radio-button-off'}
                size={20}
                color={prefs.downloadQuality === option.key ? colors.teal : colors.slateDim}
              />
            </Pressable>
          ))}
        </View>
      </Sheet>

      <Sheet visible={sheet === 'privacy'} onClose={() => setSheet(null)} title="Privacy and data">
        <AppText variant="body" color={colors.slate}>
          Your goals, favorites, playlists and progress stay on this device. If you sign in, your email and password go to
          our sign-in service (Supabase). Nothing else leaves the device yet.
        </AppText>
        <AppText variant="body" color={colors.slate} style={{ marginTop: space.md }}>
          We do not sell data. Ads and analytics are not connected in this build.
        </AppText>
      </Sheet>

      <Sheet visible={sheet === 'terms'} onClose={() => setSheet(null)} title="Terms and safety">
        <AppText variant="body" color={colors.slate}>
          Hearix plays short spoken messages for study, training, interviews, business and calm moments. It is not
          medical, mental health or financial advice, and not a substitute for professional help.
        </AppText>
        <AppText variant="body" color={colors.slate} style={{ marginTop: space.md }}>
          Scripts are checked by editors. Voices are generated with AI. We do not clone real people. Book summaries use
          original words and link to the book.
        </AppText>
      </Sheet>

      <Sheet visible={sheet === 'delete'} onClose={() => setSheet(null)} title="Delete account">
        <AppText variant="body" color={colors.slate} style={{ marginBottom: space.xl }}>
          Sign out from the Profile screen to leave this device. Full account deletion arrives with cloud sync.
        </AppText>
      </Sheet>
    </View>
  );
}

function cap(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.navy },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.sm },
  content: { paddingHorizontal: space.lg, paddingBottom: space.xxxl },
  groupTitle: { marginTop: space.xl, marginBottom: space.sm },
  group: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    paddingHorizontal: space.md,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: 12,
    minHeight: 56,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  switchText: { flex: 1, gap: 2 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingBottom: space.lg },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  optionActive: { borderColor: colors.teal, backgroundColor: 'rgba(45,212,191,0.08)' },
  footer: { marginTop: space.xxl, paddingHorizontal: space.md },
});
