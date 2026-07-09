import { StyleSheet, View } from 'react-native';
import { Card, Text, Chip } from 'react-native-paper';
import { router } from 'expo-router';
import type { Question } from '../api/questions';
import DifficultyBadge from './DifficultyBadge';
import { categoryColor } from '../theme';

interface Props { question: Question; }

export default function QuestionCard({ question }: Props) {
  const catColor = categoryColor[question.category] ?? '#8c8c8c';

  return (
    <Card
      style={styles.card}
      onPress={() => router.push(`/question/${question._id}`)}
    >
      <Card.Content>
        {/* 分类 + 难度 */}
        <View style={styles.row}>
          <Chip
            compact
            style={{ backgroundColor: catColor + '22', marginRight: 8 }}
            textStyle={{ color: catColor, fontSize: 11, fontWeight: '600' }}
          >
            {question.category}
          </Chip>
          <DifficultyBadge difficulty={question.difficulty} size="sm" />
        </View>

        {/* 标题 */}
        <Text variant="titleSmall" style={styles.title} numberOfLines={2}>
          {question.title}
        </Text>

        {/* 标签 */}
        {question.tags.length > 0 && (
          <View style={styles.tags}>
            {question.tags.slice(0, 3).map((t) => (
              <Chip key={t} compact style={styles.tag} textStyle={styles.tagText}>{t}</Chip>
            ))}
            {question.tags.length > 3 && (
              <Text style={styles.tagText}>+{question.tags.length - 3}</Text>
            )}
          </View>
        )}

        {/* 底部统计 */}
        <View style={styles.footer}>
          <Text variant="bodySmall" style={styles.meta}>👁 {question.viewCount}</Text>
          <Text variant="bodySmall" style={styles.meta}>⭐ {question.favoriteCount}</Text>
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card:     { marginHorizontal: 16, marginVertical: 6, borderRadius: 12 },
  row:      { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  title:    { marginBottom: 8, lineHeight: 20 },
  tags:     { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 8 },
  tag:      { backgroundColor: '#f0f0f0', height: 22 },
  tagText:  { fontSize: 11, color: '#666' },
  footer:   { flexDirection: 'row', gap: 12 },
  meta:     { color: '#999', fontSize: 12 },
});
