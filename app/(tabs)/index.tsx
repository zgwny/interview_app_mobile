import { useCallback, useEffect, useState } from 'react';
import { FlatList, View, StyleSheet, RefreshControl } from 'react-native';
import { Searchbar, Chip, ActivityIndicator, Text, FAB } from 'react-native-paper';
import { router } from 'expo-router';
import { listQuestions, DIFFICULTIES, type Question, type QuestionListParams } from '../../src/api/questions';
import { listCategories, type Category } from '../../src/api/categories';
import QuestionCard from '../../src/components/QuestionCard';
import { difficultyColor } from '../../src/theme';

export default function QuestionsTab() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [params, setParams]       = useState<QuestionListParams>({ page: 1, limit: 15 });
  const [hasMore, setHasMore]     = useState(true);
  const [keyword, setKeyword]     = useState('');
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    listCategories().then((res) => setCategories(res.data.categories)).catch(() => {});
  }, []);

  const load = useCallback(async (p: QuestionListParams, append = false) => {
    try {
      const res = await listQuestions(p);
      const { items, pagination } = res.data.result;
      setQuestions((prev) => append ? [...prev, ...items] : items);
      setHasMore(pagination.page < pagination.pages);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    load(params).finally(() => setLoading(false));
  }, [params, load]);

  const onRefresh = async () => {
    setRefreshing(true);
    const p = { ...params, page: 1 };
    setParams(p);
    await load(p);
    setRefreshing(false);
  };

  const onEndReached = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const p = { ...params, page: (params.page ?? 1) + 1 };
    setParams(p);
    await load(p, true);
    setLoadingMore(false);
  };

  const setFilter = (key: keyof QuestionListParams, value: any) =>
    setParams((prev) => ({ ...prev, [key]: prev[key] === value ? undefined : value, page: 1 }));

  return (
    <View style={styles.container}>
      {/* 搜索栏 */}
      <View style={styles.searchWrap}>
        <Searchbar
          placeholder="搜索题目关键词"
          value={keyword}
          onChangeText={setKeyword}
          onSubmitEditing={() => setFilter('keyword', keyword || undefined)}
          onClearIconPress={() => { setKeyword(''); setFilter('keyword', undefined); }}
          style={styles.search}
          elevation={0}
        />
      </View>

      {/* 分类筛选（动态加载）*/}
      <FlatList
        horizontal
        data={categories}
        keyExtractor={(c) => c.name}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        renderItem={({ item }) => {
          const selected = params.category === item.name;
          const color = item.color ?? '#8c8c8c';
          return (
            <Chip
              selected={selected}
              onPress={() => setFilter('category', item.name as any)}
              style={{ marginRight: 8, backgroundColor: selected ? color + '33' : '#f0f0f0' }}
              textStyle={{ color: selected ? color : '#666', fontSize: 12 }}
              compact
            >
              {item.label || item.name}
            </Chip>
          );
        }}
      />

      {/* 难度筛选 */}
      <View style={styles.diffRow}>
        {(DIFFICULTIES as unknown as string[]).map((d) => {
          const selected = params.difficulty === d;
          const color = difficultyColor[d] ?? '#8c8c8c';
          return (
            <Chip
              key={d}
              selected={selected}
              onPress={() => setFilter('difficulty', d as any)}
              style={{ marginRight: 8, backgroundColor: selected ? color + '33' : '#f0f0f0' }}
              textStyle={{ color: selected ? color : '#666', fontSize: 12 }}
              compact
            >
              {d}
            </Chip>
          );
        })}
      </View>

      {/* 题目列表 */}
      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={questions}
          keyExtractor={(q) => q._id}
          renderItem={({ item }) => <QuestionCard question={item} />}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          onEndReached={onEndReached}
          onEndReachedThreshold={0.3}
          contentContainerStyle={{ paddingBottom: 100 }}
          ListEmptyComponent={
            <Text style={styles.empty}>暂无题目</Text>
          }
          ListFooterComponent={
            loadingMore ? <ActivityIndicator style={{ margin: 16 }} /> : null
          }
        />
      )}

      {/* 快捷开始练习 FAB */}
      <FAB
        icon="play"
        label="开始练习"
        style={styles.fab}
        onPress={() => router.push('/session/new')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: '#f5f7fa' },
  searchWrap: { padding: 12, paddingBottom: 4 },
  search:     { backgroundColor: '#fff', borderRadius: 12 },
  chips:      { paddingHorizontal: 12, paddingVertical: 8 },
  diffRow:    { flexDirection: 'row', paddingHorizontal: 12, marginBottom: 4 },
  empty:      { textAlign: 'center', color: '#999', marginTop: 60 },
  fab:        { position: 'absolute', bottom: 24, right: 16 },
});
