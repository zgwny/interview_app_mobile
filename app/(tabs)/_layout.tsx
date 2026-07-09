import { Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from 'react-native-paper';

export default function TabsLayout() {
  const theme = useTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor:   theme.colors.primary,
        tabBarInactiveTintColor: '#999',
        tabBarStyle:             { backgroundColor: '#fff', borderTopColor: '#f0f0f0' },
        headerStyle:             { backgroundColor: '#fff' },
        headerTintColor:         theme.colors.primary,
        headerShadowVisible:     false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '题库',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="book-open-variant" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="practice"
        options={{
          title: '练习',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="pencil-circle-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: '我的',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="account-circle-outline" color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
