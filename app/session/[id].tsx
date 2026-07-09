import { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Button, ProgressBar, Chip, Switch, Divider, ActivityIndicator, Surface, Dialog, Portal } from 'react-native-paper';
import { useLocalSearchParams, router } from 'expo-router';
import { getSession, submitAnswer, finishSession, type Session } from '../../src/api/sessions';
import type { Question } from '../../src/api/questions';
import MarkdownView from '../../src/components/MarkdownView';
import DifficultyBadge from '../../src/components/DifficultyBadge';

export default function SessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [session, setSession]       = useState<Session | null>(null);
  const [loading, setLoading]       = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [mastered, setMastered]     = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Dialog 状态
  const [finishDialog, setFinishDialog] = useState(false);
  const [quitDialog, setQuitDialog]     = useState(false);
  const [finishing, setFinishing]       = useState(false);

  const startTime = useRef(Date.now());

  useEffect(() => {
    if (!id) return;
    getSession(id)
      .then((res) => {
        const s = res.data.session;
        setSession(s);
        const answeredIds = new Set(s.answers.map((a: any) => a.question?._id ?? a.question));
        const nextIdx = s.questions.findIndex((q: any) => !answeredIds.has(q._id ?? q));
        setCurrentIdx(nextIdx >= 0 ? nextIdx : 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <ActivityIndicator style={{ marginTop: 80 }} />;
  if (!session) return <Text style={{ textAlign: 'center', marginTop: 80 }}>会话不存在</Text>;

  const questions = session.questions as unknown as Question[];
  const question  = questions[currentIdx];
  const progress  = questions.length > 0 ? currentIdx / questions.length : 0;
  const isLast    = currentIdx === questions.length - 1;

  const handleNext = async () => {
    setSubmitting(true);
    const timeSpent = Math.round((Date.now() - startTime.current) / 1000);
    try {
      await submitAnswer(id!, {
        questionId: question._id,
        mastered,
        timeSpent,
        userAnswer: '',
      });
    } catch { /* 忽略提交错误 */ }
    setSubmitting(false);

    if (isLast) {
      setFinishDialog(true);
    } else {
      setCurrentIdx((i) => i + 1);
      setShowAnswer(false);
      setMastered(false);
      startTime.current = Date.now();
    }
  };

  const handleFinish = async () => {
    setFinishing(true);
    try {
      await finishSession(id!);
      setFinishDialog(false);
      router.replace(`/session/result/${id}`);
    } catch {
      setFinishing(false);
      setFinishDialog(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* 顶部进度 */}
      <Surface style={styles.header} elevation={1}>
        <View style={styles.headerRow}>
          <Text variant="bodySmall" style={{ color: '#999' }}>
            {currentIdx + 1} / {questions.length}
          </Text>
          <DifficultyBadge difficulty={question.difficulty} size="sm" />
          <Button mode="text" compact onPress={() => setQuitDialog(true)} textColor="#ff4d4f">退出</Button>
        </View>
        <ProgressBar progress={progress} style={styles.progress} />
      </Surface>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Text variant="titleMedium" style={styles.title}>{question.title}</Text>

        <View style={styles.contentBox}>
          <MarkdownView>{question.content}</MarkdownView>
        </View>

        <Divider style={styles.divider} />

        <Button
          mode={showAnswer ? 'contained-tonal' : 'outlined'}
          icon={showAnswer ? 'eye-off' : 'eye'}
          onPress={() => setShowAnswer(!showAnswer)}
          style={styles.answerToggle}
          compact
        >
          {showAnswer ? '隐藏答案' : '查看参考答案'}
        </Button>

        {showAnswer && (
          <View style={styles.answerBox}>
            <MarkdownView>{question.answer}</MarkdownView>
          </View>
        )}
      </ScrollView>

      {/* 底部操作栏 */}
      <Surface style={styles.footer} elevation={4}>
        <View style={styles.masteredRow}>
          <Text variant="bodyMedium">已掌握</Text>
          <Switch value={mastered} onValueChange={setMastered} />
        </View>
        <Button
          mode="contained"
          onPress={handleNext}
          loading={submitting}
          disabled={submitting}
          style={styles.nextBtn}
          contentStyle={styles.nextBtnContent}
          icon={isLast ? 'flag-checkered' : 'arrow-right'}
        >
          {isLast ? '完成练习' : '下一题'}
        </Button>
      </Surface>

      {/* 完成练习确认弹窗 */}
      <Portal>
        <Dialog visible={finishDialog} onDismiss={() => setFinishDialog(false)}>
          <Dialog.Title>完成所有题目 🎉</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">是否结束本次练习并查看结果？</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setFinishDialog(false)}>继续复习</Button>
            <Button mode="contained" onPress={handleFinish} loading={finishing} disabled={finishing}>
              查看结果
            </Button>
          </Dialog.Actions>
        </Dialog>

        {/* 退出练习确认弹窗 */}
        <Dialog visible={quitDialog} onDismiss={() => setQuitDialog(false)}>
          <Dialog.Title>退出练习</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">进度已自动保存，下次可继续。</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setQuitDialog(false)}>继续</Button>
            <Button textColor="#ff4d4f" onPress={() => router.replace('/(tabs)/practice')}>退出</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#fff' },
  header:         { padding: 16, paddingTop: 8, backgroundColor: '#fff' },
  headerRow:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  progress:       { height: 4, borderRadius: 2 },
  scroll:         { flex: 1 },
  scrollContent:  { padding: 16, paddingBottom: 24 },
  title:          { fontWeight: 'bold', marginBottom: 12, lineHeight: 24 },
  contentBox:     { backgroundColor: '#fafafa', borderRadius: 8, padding: 12, marginBottom: 8 },
  divider:        { marginVertical: 16 },
  answerToggle:   { alignSelf: 'flex-start', marginBottom: 12 },
  answerBox:      { backgroundColor: '#f6ffed', borderRadius: 8, padding: 12, borderLeftWidth: 3, borderLeftColor: '#52c41a' },
  footer:         { padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  masteredRow:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  nextBtn:        { borderRadius: 8 },
  nextBtnContent: { height: 48 },
});
