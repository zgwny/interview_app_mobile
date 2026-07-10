import Markdown from 'react-native-markdown-display';
import { StyleSheet } from 'react-native';
import { useTheme } from 'react-native-paper';

interface Props { children: string; }

export default function MarkdownView({ children }: Props) {
  const theme = useTheme();

  const styles = StyleSheet.create({
    body:         { fontSize: 15, lineHeight: 24, color: theme.colors.onSurface },
    paragraph:    { marginVertical: 4 },
    strong:       { fontWeight: 'bold' },
    em:           { fontStyle: 'italic' },

    heading1:     { fontSize: 22, fontWeight: 'bold', marginVertical: 10 },
    heading2:     { fontSize: 19, fontWeight: 'bold', marginVertical: 8 },
    heading3:     { fontSize: 17, fontWeight: '600', marginVertical: 6 },

    // 行内代码
    code_inline: {
      backgroundColor: '#f0f0f0',
      borderRadius: 3,
      paddingHorizontal: 4,
      paddingVertical: 0,
      fontFamily: 'monospace',
      fontSize: 12,
      color: '#e83e8c',
      lineHeight: 18,
    },

    // fence 和 code_block 都直接作用于 <Text> 组件
    // 所以 color 必须和 backgroundColor 写在同一个 style 里
    fence: {
      backgroundColor: '#282c34',
      borderRadius: 8,
      marginVertical: 10,
      padding: 14,
      fontFamily: 'monospace',
      fontSize: 13,
      color: '#abb2bf',      // ← 代码文字颜色（浅灰）
      lineHeight: 20,
    },
    code_block: {
      backgroundColor: '#282c34',
      borderRadius: 8,
      marginVertical: 10,
      padding: 14,
      fontFamily: 'monospace',
      fontSize: 13,
      color: '#abb2bf',      // ← 同上
      lineHeight: 20,
    },

    blockquote: {
      borderLeftWidth: 4,
      borderLeftColor: theme.colors.primary,
      paddingLeft: 12,
      marginVertical: 8,
      backgroundColor: '#f0f7ff',
      borderRadius: 4,
      paddingVertical: 4,
    },

    bullet_list:  { marginVertical: 4 },
    ordered_list: { marginVertical: 4 },
    list_item:    { marginVertical: 2 },

    hr: { borderBottomWidth: 1, borderBottomColor: '#d9d9d9', marginVertical: 12 },

    table: { borderWidth: 1, borderColor: '#d9d9d9', marginVertical: 8 },
    thead: { backgroundColor: '#fafafa' },
    th:    { padding: 8, fontWeight: 'bold' },
    td:    { padding: 8, borderTopWidth: 1, borderTopColor: '#d9d9d9' },

    link:  { color: theme.colors.primary },
  });

  return <Markdown style={styles}>{children}</Markdown>;
}
