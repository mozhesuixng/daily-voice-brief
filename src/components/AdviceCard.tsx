import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadows, spacing } from '../theme/theme';

type AdviceCardProps = { advice: string };

export function AdviceCard({ advice }: AdviceCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.iconRow}>
        <Text style={styles.icon}>💡</Text>
        <Text style={styles.eyebrow}>今日建议</Text>
      </View>
      <Text style={styles.advice}>{advice}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceWarm,
    borderRadius: radius.lg,
    ...shadows.card,
    padding: spacing.lg,
    gap: spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
  },
  iconRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  icon: { fontSize: 16 },
  eyebrow: { fontSize: 12, fontWeight: '600', letterSpacing: 1, color: colors.accent, textTransform: 'uppercase' },
  advice: { fontSize: 16, lineHeight: 25, color: colors.text },
});
