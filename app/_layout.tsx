import { useEffect } from 'react';
import { View } from 'react-native';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from '../src/store/authStore';
import { theme } from '../src/theme';

export default function RootLayout() {
  const { hydrated, hydrate, token } = useAuthStore();

  useEffect(() => { hydrate(); }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!token) {
      router.replace('/(auth)/login');
    }
  }, [hydrated, token]);

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PaperProvider theme={theme}>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="question/[id]"
              options={{ headerShown: true, title: '题目详情', headerBackTitle: '返回' }}
            />
            <Stack.Screen
              name="session/new"
              options={{ headerShown: true, title: '开始练习', headerBackTitle: '返回', presentation: 'modal' }}
            />
            <Stack.Screen
              name="session/[id]"
              options={{ headerShown: true, title: '练习中', headerBackVisible: false }}
            />
            <Stack.Screen
              name="session/result/[id]"
              options={{ headerShown: true, title: '练习结果', headerBackVisible: false }}
            />
          </Stack>
        </PaperProvider>
      </SafeAreaProvider>
    </View>
  );
}
