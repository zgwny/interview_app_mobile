import { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Text, TextInput, Button, HelperText } from 'react-native-paper';
import { router, Link } from 'expo-router';
import { login } from '../../src/api/auth';
import { useAuthStore } from '../../src/store/authStore';

export default function LoginScreen() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [showPwd, setShowPwd]   = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);

  const handleLogin = async () => {
    setError('');
    if (!email || !password) { setError('请填写邮箱和密码'); return; }
    setLoading(true);
    try {
      const res = await login({ email: email.trim(), password });
      await setAuth(res.data.data.token, res.data.data.user);
      router.replace('/(tabs)/');
    } catch (err: any) {
      setError(err.response?.data?.error || '登录失败，请检查账号密码');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Logo 区 */}
        <View style={styles.header}>
          <Text variant="headlineMedium" style={styles.title}>面试题练习</Text>
          <Text variant="bodyMedium" style={styles.sub}>Interview Practice App</Text>
        </View>

        {/* 表单 */}
        <View style={styles.form}>
          <TextInput
            label="邮箱"
            value={email}
            onChangeText={setEmail}
            mode="outlined"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
            left={<TextInput.Icon icon="email-outline" />}
          />
          <TextInput
            label="密码"
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            secureTextEntry={!showPwd}
            style={styles.input}
            left={<TextInput.Icon icon="lock-outline" />}
            right={<TextInput.Icon icon={showPwd ? 'eye-off' : 'eye'} onPress={() => setShowPwd(!showPwd)} />}
          />

          {error ? <HelperText type="error" visible>{error}</HelperText> : null}

          <Button
            mode="contained"
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
            style={styles.btn}
            contentStyle={styles.btnContent}
          >
            登录
          </Button>

          <View style={styles.footer}>
            <Text variant="bodySmall" style={{ color: '#999' }}>没有账号？</Text>
            <Link href="/(auth)/register">
              <Text variant="bodySmall" style={{ color: '#1677ff' }}>立即注册</Text>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex:       { flex: 1, backgroundColor: '#f5f7fa' },
  container:  { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header:     { alignItems: 'center', marginBottom: 40 },
  title:      { fontWeight: 'bold', color: '#1677ff', marginBottom: 4 },
  sub:        { color: '#999' },
  form:       { backgroundColor: '#fff', borderRadius: 16, padding: 24, elevation: 2 },
  input:      { marginBottom: 12 },
  btn:        { marginTop: 8, borderRadius: 8 },
  btnContent: { height: 48 },
  footer:     { flexDirection: 'row', justifyContent: 'center', gap: 4, marginTop: 16 },
});
