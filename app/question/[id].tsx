import { useEffect, useState } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { Text, Chip, Divider, ActivityIndicator, IconButton, Snackbar } from 'react-native-paper';
import { useLocalSearchParams } from 'expo-router';
import { getQuestion, toggleFavorite, type Question } from '../../src/api/questions';
import { useAuthStore } from '../../src/store/authStore';
import DifficultyBadge from '../../src/components/DifficultyBadge';
import MarkdownView from '../../src/components/MarkdownView';
import { categoryColor } from '../../src/theme';

export default function QuestionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [question, setQuestion]   = useState<Question | null>(null);
  const [loading, setLoading]     = useState(true);
  const [favorited, setFavorited] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [snack, setSnack]         = useState('');
  const token = useAuthStore((s) => s.token);

  useEffect(() => {
    if (!id) return;
    getQuestion(id)
      .then((res) => setQuestion(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleFavorite = async () => {
    if (!token) { setSnack('请先登录'); return; }
    try {
      const res = await toggleFavorite(id!);
      const fav = res.data.result.favorited;
      setFavorited(fav);
      setSnack(fav ? '已收藏 ⭐' : '已取消收藏');
    } catch {
      setSnack('操作失败');
    }
  };

  if (loading) return <ActivityIndicator style={{ marginTop: 60 }} />;
  if (!question) return <Text style={{ textAlign: 'center', marginTop: 60, color: '#999' }}>题目不存在</Text>;

  const catColor = categoryColor[question.category] ?? '#8c8c8c';

  return (
    <>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* 标题 */}
        <Text variant="titleLarge" style={styles.title}>{question.title}</Text>

        {/* 元数据行 */}
        <View style={styles.metaRow}>
          <Chip compact style={{ backgroundColor: catColor + '22' }} textStyle={{ color: catColor, fontSize: 12 }}>
            {question.category}
          </Chip>
          <DifficultyBadge difficulty={question.difficulty} size="sm" />
          <View style={{ flex: 1 }} />
          <IconButton
            icon={favorited ? 'star' : 'star-outline'}
            iconColor={favorited ? '#faad14' : '#999'}
            size={22}
            onPress={handleFavorite}
            style={{ margin: 0 }}
          />
        </View>

        {/* 标签 */}
        {question.tags.length > 0 && (
          <View style={styles.tags}>
            {question.tags.map((t) => (
              <Chip key={t} compact style={styles.tag} textStyle={styles.tagText}>{t}</Chip>
            ))}
          </View>
        )}

        <Divider style={styles.divider} />

        {/* 题目内容 */}
        <Text variant="titleSmall" style={styles.sectionTitle}>题目内容</Text>
        <View style={styles.contentBox}>
          <MarkdownView>{question.content}</MarkdownView>
        </View>

        <Divider style={styles.divider} />

        {/* 参考答案（点击显示） */}
        <View style={styles.answerHeader}>
          <Text variant="titleSmall" style={styles.sectionTitle}>参考答案</Text>
          <Chip
            compact
            icon={showAnswer ? 'eye-off' : 'eye'}
            onPress={() => setShowAnswer(!showAnswer)}
            style={{ backgroundColor: showAnswer ? '#e6f4ff' : '#f5f5f5' }}
            textStyle={{ fontSize: 12, color: showAnswer ? '#1677ff' : '#666' }}
          >
            {showAnswer ? '隐藏答案' : '查看答案'}
          </Chip>
        </View>

        {showAnswer && (
          <View style={styles.answerBox}>
            <MarkdownView>{question.answer}</MarkdownView>
          </View>
        )}

        {/* 底部信息 */}
        <View style={styles.footer}>
          <Text variant="bodySmall" style={styles.footerText}>👁 {question.viewCount} 次浏览</Text>
          <Text variant="bodySmall" style={styles.footerText}>⭐ {question.favoriteCount} 次收藏</Text>
          <Text variant="bodySmall" style={styles.footerText}>by {question.createdBy?.username ?? '-'}</Text>
        </View>
      </ScrollView>

      <Snackbar visible={!!snack} onDismiss={() => setSnack('')} duration={2000}>{snack}</Snackbar>
    </>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#fff' },
  content:       { padding: 16, paddingBottom: 40 },
  title:         { fontWeight: 'bold', marginBottom: 12, lineHeight: 28 },
  metaRow:       { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  tags:          { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  tag:           { backgroundColor: '#f5f5f5', height: 24 },
  tagText:       { fontSize: 11, color: '#666' },
  divider:       { marginVertical: 16 },
  sectionTitle:  { fontWeight: '600', marginBottom: 8, color: '#333' },
  contentBox:    { backgroundColor: '#fafafa', borderRadius: 8, padding: 12 },
  answerHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  answerBox:     { backgroundColor: '#f6ffed', borderRadius: 8, padding: 12, borderLeftWidth: 3, borderLeftColor: '#52c41a' },
  footer:        { flexDirection: 'row', gap: 16, marginTop: 24 },
  footerText:    { color: '#bbb' },
});
