import { Redirect } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useUser } from '@/state/UserProvider';
import { colors } from '@/theme';

export default function Index() {
  const { ready, onboardingDone } = useUser();

  if (!ready) return <View style={styles.hold} />;
  return <Redirect href={onboardingDone ? '/home' : '/onboarding/goals'} />;
}

const styles = StyleSheet.create({
  hold: { flex: 1, backgroundColor: colors.navy },
});
