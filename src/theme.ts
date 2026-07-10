import { MD3LightTheme } from 'react-native-paper';

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary:         '#1677ff',
    primaryContainer: '#e6f4ff',
    secondary:       '#52c41a',
    error:           '#ff4d4f',
    background:      '#f5f7fa',
    surface:         '#ffffff',
    onSurface:       '#1a1a1a',
    outline:         '#d9d9d9',
  },
};

export type AppTheme = typeof theme;

// 难度色
export const difficultyColor: Record<string, string> = {
  easy:   '#52c41a',
  medium: '#fa8c16',
  hard:   '#ff4d4f',
};

// 分类色
export const categoryColor: Record<string, string> = {
  javascript: '#f5a623',
  typescript: '#1677ff',
  css:        '#13c2c2',
  html:       '#87d068',
  react:      '#61dafb',
  vue:        '#42b883',
  node:       '#722ed1',
  network:    '#eb2f96',
  algorithm:  '#fa541c',
  sql:        '#fa8c16',
  devops:     '#13c2c2',
  other:      '#8c8c8c',
};
