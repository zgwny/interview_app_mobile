import { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, FlatList } from 'react-native';
import { Text, Card, Button, ProgressBar, Chip, ActivityIndicator, Divider } from 'react-native-paper';
import { useLocalSearchParams, router } from 'expo-router';
import { getSession, type Session } from '../../../src/api/sessions';
import type { Question } from '../../../src/api/questions';
import DifficultyBadge from '../../../src/components/DifficultyBadge';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';

dayjs.extend(duration);

export default function SessionResultScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getSession(id)
      .then((res) => setSession(res.data.session))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <ActivityIndicator style={{ marginTop: 80 }} />;
  if (!session) return <Text style={{ textAlign: 'center', marginTop: 80 }}>会话不存在</Text>;

  const questions = session.questions as unknown as Question[];
  const masteredSet = new Set(
    session.answers.filter((a: any) => a.mastered).map((a: any) => a.question?._id ?? a.question)
  );
  const masteredCount = session.masteredCount ?? masteredSet.size;
  const totalCount    = session.totalCount ?? questions.length;
  const rate          = totalCount > 0 ? masteredCount / totalCount : 0;
  const ratePercent   = Math.round(rate * 100);

  const rateColor = rate >= 0.8 ? '#52c41a' : rate >= 0.5 ? '#fa8c16' : '#ff4d4f';
  const rateLabel = rate >= 0.8 ? '优秀 🎉' : rate >= 0.5 ? '良好 💪' : '继续加油 📖';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* 成绩卡片 */}
      <Card style={styles.scoreCard}>
        <Card.Content style={styles.scoreContent}>
          <Text variant="displaySmall" style={{ fontWeight: 'bold', color: rateColor }}>
            {ratePercent}%
          </Text>
          <Text variant="titleMedium" style={{ color: rateColor, marginBottom: 4 }}>{rateLabel}</Text>
          <Text variant="bodySmall" style={{ color: '#999' }}>
            掌握 {masteredCount} / {totalCount} 题
          </Text>
          <ProgressBar
            progress={rate}
            style={styles.scoreBar}
            color={rateColor}
          />
        </Card.Content>
      </Card>

      {/* 统计详情 */}
      <Card style={styles.statsCard}>
        <Card.Content>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text variant="headlineSmall" style={styles.statNum}>{totalCount}</Text>
              <Text variant="bodySmall" style={styles.statLabel}>总题数</Text>
            </View>
            <Divider style={styles.vDivider} />
            <View style={styles.statItem}>
              <Text variant="headlineSmall" style={{ ...styles.statNum, color: '#52c41a' }}>{masteredCount}</Text>
              <Text variant="bodySmall" style={styles.statLabel}>已掌握</Text>
            </View>
            <Divider style={styles.vDivider} />
            <View style={styles.statItem}>
              <Text variant="headlineSmall" style={{ ...styles.statNum, color: '#ff4d4f' }}>{totalCount - masteredCount}</Text>
              <Text variant="bodySmall" style={styles.statLabel}>待复习</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* 题目明细 */}
      <Text variant="titleSmall" style={styles.sectionTitle}>题目明细</Text>
      {questions.map((q, i) => {
        const isMastered = masteredSet.has(q._id);
        return (
          <Card
            key={q._id}
            style={[styles.questionCard, { borderLeftColor: isMastered ? '#52c41a' : '#ff4d4f' }]}
            onPress={() => router.push(`/question/${q._id}`)}
          >
            <Card.Content>
              <View style={styles.questionRow}>
                <Text variant="bodySmall" style={{ color: '#999', width: 24 }}>{i + 1}.</Text>
                <Text variant="bodyMedium" style={styles.questionTitle} numberOfLines={2}>{q.title}</Text>
                <Chip
                  compact
                  style={{ backgroundColor: isMastered ? '#f6ffed' : '#fff1f0' }}
                  textStyle={{ fontSize: 11, color: isMastered ? '#52c41a' : '#ff4d4f' }}
                >
                  {isMastered ? '已掌握' : '待复习'}
                </Chip>
              </View>
              <View style={styles.questionMeta}>
                <DifficultyBadge difficulty={q.difficulty} size="sm" />
              </View>
            </Card.Content>
          </Card>
        );
      })}

      {/* 操作按钮 */}
      <View style={styles.actions}>
        <Button
          mode="contained"
          icon="play"
          onPress={() => router.push('/session/new')}
          style={[styles.btn, { flex: 1 }]}
        >
          再来一次
        </Button>
        <Button
          mode="outlined"
          icon="home"
          onPress={() => router.replace('/(tabs)/')}
          style={[styles.btn, { flex: 1 }]}
        >
          回到首页
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#f5f7fa' },
  content:      { padding: 16, paddingBottom: 40 },
  scoreCard:    { borderRadius: 16, marginBottom: 12 },
  scoreContent: { alignItems: 'center', paddingVertical: 8 },
  scoreBar:     { width: '100%', height: 8, borderRadius: 4, marginTop: 12 },
  statsCard:    { borderRadius: 12, marginBottom: 16 },
  statsRow:     { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  statItem:     { alignItems: 'center', flex: 1, paddingVertical: 8 },
  statNum:      { fontWeight: 'bold', color: '#1677ff' },
  statLabel:    { color: '#999', marginTop: 2 },
  vDivider:     { width: 1, height: 48, backgroundColor: '#f0f0f0' },
  sectionTitle: { fontWeight: '600', marginBottom: 8, color: '#333' },
  questionCard: { marginBottom: 8, borderRadius: 8, borderLeftWidth: 4 },
  questionRow:  { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  questionTitle:{ flex: 1 },
  questionMeta: { flexDirection: 'row', marginTop: 6, gap: 8 },
  actions:      { flexDirection: 'row', gap: 12, marginTop: 20 },
  btn:          { borderRadius: 8 },
});
