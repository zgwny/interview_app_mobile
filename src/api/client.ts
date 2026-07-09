import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE ??
  (Constants.expoConfig?.extra?.apiBase as string) ??
  'http://49.232.199.82';

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

/** 统一 token 读取：Web 用 localStorage，原生用 SecureStore */
async function getToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return localStorage.getItem('token');
  }
  const SecureStore = await import('expo-secure-store');
  return SecureStore.getItemAsync('token');
}

// 请求拦截：自动附加 JWT
client.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default client;
