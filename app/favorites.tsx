import { useCallback, useEffect, useState } from 'react';
import { FlatList, View, StyleSheet, RefreshControl } from 'react-native';
import { Text, ActivityIndicator } from 'react-native-paper';
import { Stack } from 'expo-router';
import { getFavorites, type Question } from '../src/api/questions';
import QuestionCard from '../src/components/QuestionCard';

export default function FavoritesScreen() {
  const [items, setItems]         = useState<Question[]>([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await getFavorites({ page: 1, limit: 50 });
      setItems(res.data.items ?? []);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: '我的收藏', headerBackTitle: '返回' }} />
      {loading ? (
        <ActivityIndicator style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          style={styles.container}
          data={items}
          keyExtractor={(q) => q._id}
          renderItem={({ item }) => <QuestionCard question={item} />}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={{ paddingVertical: 12, paddingBottom: 40 }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text variant="bodyLarge" style={{ color: '#999' }}>暂无收藏题目</Text>
              <Text variant="bodySmall" style={{ color: '#bbb', marginTop: 4 }}>在题目详情页点击 ⭐ 收藏</Text>
            </View>
          }
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  empty:     { alignItems: 'center', marginTop: 80 },
});
