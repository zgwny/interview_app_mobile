import { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Button, Chip, SegmentedButtons, TextInput, Snackbar } from 'react-native-paper';
import { router } from 'expo-router';
import { DIFFICULTIES } from '../../src/api/questions';
import { listCategories, type Category } from '../../src/api/categories';
import { createSession } from '../../src/api/sessions';

export default function NewSessionScreen() {
  const [category, setCategory]     = useState<string>('');
  const [difficulty, setDifficulty] = useState<string>('');
  const [count, setCount]           = useState('10');
  const [loading, setLoading]       = useState(false);
  const [snack, setSnack]           = useState('');
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    listCategories().then((res) => setCategories(res.data.categories)).catch(() => {});
  }, []);

  const handleStart = async () => {
    const c = parseInt(count, 10);
    if (isNaN(c) || c < 1 || c > 50) {
      setSnack('题目数量请设置在 1-50 之间');
      return;
    }
    setLoading(true);
    try {
      const res = await createSession({
        category:   category   || undefined,
        difficulty: difficulty || undefined,
        count: c,
      } as any);
      router.replace(`/session/${res.data.session._id}`);
    } catch (err: any) {
      setSnack(err.response?.data?.error || '创建失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text variant="titleMedium" style={styles.label}>分类（可选）</Text>
        <View style={styles.chips}>
          {categories.map((c) => {
            const selected = category === c.name;
            const color = c.color ?? '#8c8c8c';
            return (
              <Chip
                key={c.name}
                selected={selected}
                onPress={() => setCategory(selected ? '' : c.name)}
                style={{ backgroundColor: selected ? color + '33' : '#f5f5f5', marginBottom: 8, marginRight: 8 }}
                textStyle={{ color: selected ? color : '#666', fontSize: 12 }}
                compact
              >
                {c.label || c.name}
              </Chip>
            );
          })}
        </View>

        <Text variant="titleMedium" style={styles.label}>难度（可选）</Text>
        <SegmentedButtons
          value={difficulty}
          onValueChange={setDifficulty}
          style={styles.segment}
          buttons={[
            { value: '',       label: '不限' },
            ...DIFFICULTIES.map((d) => ({ value: d, label: d })),
          ]}
        />

        <Text variant="titleMedium" style={styles.label}>题目数量</Text>
        <TextInput
          mode="outlined"
          value={count}
          onChangeText={setCount}
          keyboardType="number-pad"
          style={styles.countInput}
          right={<TextInput.Affix text="/ 50" />}
        />

        <View style={styles.summary}>
          <Text variant="bodyMedium" style={{ color: '#666' }}>
            将从{category ? `「${category}」` : '所有分类'}中随机抽取
            {difficulty ? `「${difficulty}」` : '任意难度'}题目 {count} 道
          </Text>
        </View>

        <Button
          mode="contained"
          icon="play"
          onPress={handleStart}
          loading={loading}
          disabled={loading}
          style={styles.btn}
          contentStyle={styles.btnContent}
        >
          开始练习
        </Button>
      </ScrollView>

      <Snackbar visible={!!snack} onDismiss={() => setSnack('')} duration={3000}>
        {snack}
      </Snackbar>
    </>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: '#fff' },
  content:    { padding: 20, paddingBottom: 40 },
  label:      { fontWeight: '600', marginBottom: 12, marginTop: 16 },
  chips:      { flexDirection: 'row', flexWrap: 'wrap' },
  segment:    { marginBottom: 8 },
  countInput: { marginBottom: 8, width: 160 },
  summary:    { backgroundColor: '#f0f7ff', borderRadius: 8, padding: 12, marginTop: 16, marginBottom: 8 },
  btn:        { marginTop: 24, borderRadius: 8 },
  btnContent: { height: 50 },
});
