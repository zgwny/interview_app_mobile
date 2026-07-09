import { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Avatar, Card, List, Button, Divider, ActivityIndicator, Dialog, Portal } from 'react-native-paper';
import { router } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { listSessions } from '../../src/api/sessions';
import { getFavorites } from '../../src/api/questions';

export default function ProfileTab() {
  const { user, logout } = useAuthStore();
  const [stats, setStats]         = useState({ total: 0, finished: 0, favorites: 0 });
  const [loading, setLoading]     = useState(true);
  const [logoutDialog, setLogoutDialog] = useState(false);

  useEffect(() => {
    Promise.all([
      listSessions({ page: 1, limit: 1 }),
      listSessions({ page: 1, limit: 1, status: 'finished' }),
      getFavorites({ page: 1, limit: 1 }),
    ]).then(([all, finished, favs]) => {
      setStats({
        total:     all.data.result.pagination?.total ?? 0,
        finished:  finished.data.result.pagination?.total ?? 0,
        favorites: (favs.data.items ?? []).length,
      });
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleLogoutConfirm = async () => {
    setLogoutDialog(false);
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* 用户信息卡片 */}
      <Card style={styles.profileCard}>
        <Card.Content style={styles.profileContent}>
          <Avatar.Text
            size={64}
            label={(user?.username?.[0] ?? 'U').toUpperCase()}
            style={{ backgroundColor: user?.role === 'admin' ? '#faad14' : '#1677ff' }}
          />
          <View style={styles.profileInfo}>
            <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>{user?.username}</Text>
            <Text variant="bodySmall" style={{ color: '#999' }}>{user?.email}</Text>
            {user?.role === 'admin' && (
              <Text variant="labelSmall" style={styles.adminBadge}>管理员</Text>
            )}
          </View>
        </Card.Content>
      </Card>

      {/* 统计数据 */}
      {loading ? (
        <ActivityIndicator style={{ margin: 24 }} />
      ) : (
        <Card style={styles.statsCard}>
          <Card.Content style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text variant="headlineSmall" style={styles.statNum}>{stats.total}</Text>
              <Text variant="bodySmall" style={styles.statLabel}>练习次数</Text>
            </View>
            <Divider style={styles.vDivider} />
            <View style={styles.statItem}>
              <Text variant="headlineSmall" style={{ ...styles.statNum, color: '#52c41a' }}>{stats.finished}</Text>
              <Text variant="bodySmall" style={styles.statLabel}>已完成</Text>
            </View>
            <Divider style={styles.vDivider} />
            <View style={styles.statItem}>
              <Text variant="headlineSmall" style={{ ...styles.statNum, color: '#faad14' }}>{stats.favorites}</Text>
              <Text variant="bodySmall" style={styles.statLabel}>收藏题目</Text>
            </View>
          </Card.Content>
        </Card>
      )}

      {/* 功能列表 */}
      <Card style={styles.menuCard}>
        <List.Item
          title="我的收藏"
          left={(p) => <List.Icon {...p} icon="star-outline" />}
          right={(p) => <List.Icon {...p} icon="chevron-right" />}
          onPress={() => router.push('/favorites')}
        />
        <Divider />
        <List.Item
          title="练习历史"
          left={(p) => <List.Icon {...p} icon="history" />}
          right={(p) => <List.Icon {...p} icon="chevron-right" />}
          onPress={() => router.push('/(tabs)/practice')}
        />
      </Card>

      {/* 退出登录 */}
      <Button
        mode="outlined"
        icon="logout"
        onPress={() => setLogoutDialog(true)}
        style={styles.logoutBtn}
        textColor="#ff4d4f"
      >
        退出登录
      </Button>

      {/* 退出确认弹窗 */}
      <Portal>
        <Dialog visible={logoutDialog} onDismiss={() => setLogoutDialog(false)}>
          <Dialog.Title>退出登录</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">确认退出当前账号？</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setLogoutDialog(false)}>取消</Button>
            <Button textColor="#ff4d4f" onPress={handleLogoutConfirm}>退出</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#f5f7fa' },
  content:        { padding: 16, paddingBottom: 40 },
  profileCard:    { borderRadius: 12, marginBottom: 12 },
  profileContent: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  profileInfo:    { flex: 1 },
  adminBadge:     { color: '#faad14', backgroundColor: '#fff7e6', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, alignSelf: 'flex-start', marginTop: 4 },
  statsCard:      { borderRadius: 12, marginBottom: 12 },
  statsRow:       { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  statItem:       { alignItems: 'center', flex: 1, paddingVertical: 8 },
  statNum:        { fontWeight: 'bold', color: '#1677ff' },
  statLabel:      { color: '#999', marginTop: 2 },
  vDivider:       { width: 1, height: '100%', backgroundColor: '#f0f0f0' },
  menuCard:       { borderRadius: 12, marginBottom: 12 },
  logoutBtn:      { marginTop: 8, borderColor: '#ff4d4f', borderRadius: 8 },
});
