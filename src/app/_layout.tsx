import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Sora_400Regular, Sora_600SemiBold, Sora_700Bold } from '@expo-google-fonts/sora';
import { SplashAnimation } from '@/components/SplashAnimation';
import { AuthProvider } from '@/state/AuthProvider';
import { CatalogProvider } from '@/state/CatalogProvider';
import { UserProvider } from '@/state/UserProvider';
import { PlayerProvider } from '@/state/PlayerProvider';
import { colors } from '@/theme';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Sora_400Regular, Sora_600SemiBold, Sora_700Bold });
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    // The overlay must end even if the animation callback is missed on web.
    const timer = setTimeout(() => setIntroDone(true), 3400);
    return () => clearTimeout(timer);
  }, []);

  const showSplash = !introDone || !fontsLoaded;

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <CatalogProvider>
          <UserProvider>
            <PlayerProvider>
              <StatusBar style="light" />
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: colors.navy },
                  animation: 'slide_from_right',
                }}
              >
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="player" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
              </Stack>
              {showSplash ? (
                <View style={StyleSheet.absoluteFill}>
                  <SplashAnimation onDone={() => setIntroDone(true)} />
                </View>
              ) : null}
            </PlayerProvider>
          </UserProvider>
        </CatalogProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
