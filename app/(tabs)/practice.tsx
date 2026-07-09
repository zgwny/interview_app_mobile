import { useCallback, useEffect, useState } from 'react';
import { FlatList, View, StyleSheet, RefreshControl } from 'react-native';
import { Text, Card, Button, Chip, ActivityIndicator, SegmentedButtons } from 'react-native-paper';
import { router } from 'expo-router';
import dayjs from 'dayjs';
import { listSessions, type Session } from '../../src/api/sessions';

export default function PracticeTab() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [status, setStatus]     = useState<string>('');

  const load = useCallback(async (st = status) => {
    try {
      const res = await listSessions({ page: 1, limit: 20, status: st || undefined });
      setSessions(res.data.result.items);
    } catch {
      // ignore
    }
  }, [status]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const onStatusChange = (v: string) => {
    setStatus(v);
  };

  return (
    <View style={styles.container}>
      {/* 顶部操作栏 */}
      <View style={styles.header}>
        <Button
          mode="contained"
          icon="play"
          onPress={() => router.push('/session/new')}
          style={styles.startBtn}
        >
          新建练习
        </Button>
      </View>

      {/* 状态筛选 */}
      <SegmentedButtons
        value={status}
        onValueChange={onStatusChange}
        style={styles.segment}
        buttons={[
          { value: '',         label: '全部'   },
          { value: 'ongoing',  label: '进行中' },
          { value: 'finished', label: '已完成' },
        ]}
      />

      {/* 历史会话列表 */}
      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={sessions}
          keyExtractor={(s) => s._id}
          contentContainerStyle={{ padding: 12, paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text variant="bodyLarge" style={{ color: '#999' }}>暂无练习记录</Text>
              <Text variant="bodySmall" style={{ color: '#bbb', marginTop: 4 }}>点击「新建练习」开始刷题</Text>
            </View>
          }
          renderItem={({ item }) => (
            <Card style={styles.card} onPress={() =>
              item.status === 'ongoing'
                ? router.push(`/session/${item._id}`)
                : router.push(`/session/result/${item._id}`)
            }>
              <Card.Content>
                <View style={styles.cardHeader}>
                  <Chip
                    compact
                    style={{
                      backgroundColor: item.status === 'finished' ? '#f6ffed' : '#fff7e6',
                    }}
                    textStyle={{
                      color: item.status === 'finished' ? '#52c41a' : '#fa8c16',
                      fontSize: 11,
                    }}
                  >
                    {item.status === 'finished' ? '已完成' : '进行中'}
                  </Chip>
                  <Text variant="bodySmall" style={{ color: '#999' }}>
                    {dayjs(item.createdAt).format('MM-DD HH:mm')}
                  </Text>
                </View>

                <View style={styles.statsRow}>
                  <Text variant="bodyMedium">共 <Text style={styles.bold}>{item.totalCount}</Text> 题</Text>
                  {item.status === 'finished' && (
                    <Text variant="bodyMedium">
                      掌握 <Text style={{ ...styles.bold, color: '#52c41a' }}>{item.masteredCount}</Text> 题
                    </Text>
                  )}
                  {item.status === 'ongoing' && (
                    <Text variant="bodyMedium">
                      已答 <Text style={styles.bold}>{item.answers?.length ?? 0}</Text> 题
                    </Text>
                  )}
                </View>

                {/* 筛选条件标签 */}
                <View style={{ flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                  {item.filter?.category && (
                    <Chip compact style={{ backgroundColor: '#e6f4ff' }} textStyle={{ fontSize: 11, color: '#1677ff' }}>
                      {item.filter.category}
                    </Chip>
                  )}
                  {item.filter?.difficulty && (
                    <Chip compact style={{ backgroundColor: '#fff7e6' }} textStyle={{ fontSize: 11, color: '#fa8c16' }}>
                      {item.filter.difficulty}
                    </Chip>
                  )}
                </View>
              </Card.Content>
            </Card>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: '#f5f7fa' },
  header:     { padding: 16, paddingBottom: 8 },
  startBtn:   { borderRadius: 8 },
  segment:    { marginHorizontal: 16, marginBottom: 8 },
  card:       { marginBottom: 10, borderRadius: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  statsRow:   { flexDirection: 'row', gap: 16 },
  bold:       { fontWeight: 'bold' },
  empty:      { alignItems: 'center', marginTop: 60 },
});
