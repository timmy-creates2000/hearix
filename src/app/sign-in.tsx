import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/components/AppText';
import { Logo } from '@/components/Logo';
import { IconButton } from '@/components/ui';
import { colors, fonts, radius, space } from '@/theme';
import { useAuth } from '@/state/AuthProvider';

type Mode = 'signin' | 'signup';

export default function SignInScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { signIn, signUp, configured } = useAuth();

  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const isSignUp = mode === 'signup';
  const canSubmit = email.includes('@') && password.length >= 6 && !busy && configured;

  async function submit() {
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    const result = isSignUp ? await signUp(email, password) : await signIn(email, password);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (result.needsConfirm) {
      setSent(true);
      return;
    }
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/profile');
  }

  function switchMode() {
    setMode(isSignUp ? 'signin' : 'signup');
    setError(null);
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.topBar, { paddingTop: insets.top }]}>
        <IconButton name="close" label="Close" onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/profile'))} />
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Logo size={56} />
          <AppText variant="h1" align="center" style={{ marginTop: space.lg }}>
            {sent ? 'Check your email' : isSignUp ? 'Make your account' : 'Welcome back'}
          </AppText>
          <AppText variant="body" color={colors.slate} align="center">
            {sent
              ? `We sent a link to ${email.trim()}. Open it to finish, then sign in here.`
              : isSignUp
                ? 'Keep your goals, favorites and streak on every device.'
                : 'Your saved audio and streak are waiting.'}
          </AppText>
        </View>

        {!configured ? (
          <View style={styles.notice}>
            <Ionicons name="alert-circle-outline" size={18} color={colors.gold} />
            <AppText variant="caption" color={colors.slate} style={{ flex: 1 }}>
              Sign-in is not set up in this build. The project keys are missing.
            </AppText>
          </View>
        ) : null}

        {sent ? (
          <Pressable
            onPress={() => {
              setSent(false);
              setMode('signin');
            }}
            style={styles.cta}
            accessibilityRole="button"
          >
            <AppText variant="label" color={colors.navy}>
              Back to sign in
            </AppText>
          </Pressable>
        ) : (
          <>
            <View style={styles.field}>
              <AppText variant="caption" color={colors.slate}>
                Email
              </AppText>
              <TextInput
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setError(null);
                }}
                placeholder="you@example.com"
                placeholderTextColor={colors.slateDim}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                inputMode="email"
                accessibilityLabel="Email"
                style={styles.input}
              />
            </View>

            <View style={styles.field}>
              <AppText variant="caption" color={colors.slate}>
                Password
              </AppText>
              <TextInput
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setError(null);
                }}
                placeholder="At least 6 characters"
                placeholderTextColor={colors.slateDim}
                secureTextEntry
                autoCapitalize="none"
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                textContentType={isSignUp ? 'newPassword' : 'password'}
                accessibilityLabel="Password"
                onSubmitEditing={submit}
                returnKeyType="go"
                style={styles.input}
              />
            </View>

            {error ? (
              <View style={styles.error}>
                <Ionicons name="alert-circle" size={16} color={colors.danger} />
                <AppText variant="caption" color={colors.danger} style={{ flex: 1 }}>
                  {error}
                </AppText>
              </View>
            ) : null}

            <Pressable
              onPress={submit}
              disabled={!canSubmit}
              accessibilityRole="button"
              accessibilityState={{ disabled: !canSubmit, busy }}
              style={({ pressed }) => [styles.cta, !canSubmit && styles.ctaOff, pressed && { opacity: 0.9 }]}
            >
              <AppText variant="label" color={canSubmit ? colors.navy : colors.slateDim}>
                {busy ? 'One moment…' : isSignUp ? 'Create account' : 'Sign in'}
              </AppText>
            </Pressable>

            <Pressable onPress={switchMode} accessibilityRole="button" style={styles.switch}>
              <AppText variant="caption" color={colors.slate}>
                {isSignUp ? 'Already have an account? ' : 'New to Hearix? '}
                <AppText variant="caption" color={colors.teal}>
                  {isSignUp ? 'Sign in' : 'Make one'}
                </AppText>
              </AppText>
            </Pressable>
          </>
        )}

        <AppText variant="caption" color={colors.slateDim} align="center" style={{ marginTop: space.xxl }}>
          We keep your email, your progress and your saved audio. You can sign out any time.
        </AppText>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.navy },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.sm },
  content: { paddingHorizontal: space.xl, paddingBottom: space.xxxl },
  hero: { alignItems: 'center', gap: space.sm, marginTop: space.lg },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: 'rgba(251,191,36,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.35)',
    marginTop: space.xl,
  },
  field: { gap: 6, marginTop: space.lg },
  input: {
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingHorizontal: space.lg,
    color: colors.ink,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginTop: space.md,
  },
  cta: {
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: space.xl,
  },
  ctaOff: { backgroundColor: colors.card },
  switch: { alignItems: 'center', paddingVertical: space.lg },
});
