import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadows, spacing } from '../theme/theme';

type ScriptPreviewProps = {
  expanded: boolean;
  script: string;
  onToggle: () => void;
};

export function ScriptPreview({ expanded, script, onToggle }: ScriptPreviewProps) {
  return (
    <View style={styles.card}>
      <Pressable onPress={onToggle} style={styles.header}>
        <Text style={styles.eyebrow}>📜 查看文字稿</Text>
        <Text style={styles.toggle}>{expanded ? '收起 ▲' : '展开 ▼'}</Text>
      </Pressable>
      {expanded ? (
        <View style={styles.scriptBox}>
          <Text style={styles.scriptText}>{script}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    ...shadows.card,
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  toggle: {
    fontSize: 13,
    color: colors.textMuted,
  },
  scriptBox: {
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    padding: spacing.md,
  },
  scriptText: {
    fontSize: 14,
    lineHeight: 23,
    color: colors.text,
  },
});
