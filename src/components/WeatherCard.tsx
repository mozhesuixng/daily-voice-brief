import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadows, spacing } from '../theme/theme';

type WeatherCardProps = {
  city: string;
  condition: string;
  temperatureRange: string;
  rainHint: string;
  commuteAdvice: string;
};

export function WeatherCard({ city, condition, temperatureRange, rainHint, commuteAdvice }: WeatherCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>天气与出行</Text>
        <Text style={styles.city}>{city}</Text>
      </View>

      <View style={styles.metrics}>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>天气</Text>
          <Text style={styles.metricValue}>{condition}</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>温度</Text>
          <Text style={styles.metricValue}>{temperatureRange}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.adviceSection}>
        <Text style={styles.adviceTitle}>出行提醒</Text>
        <Text style={styles.adviceBody}>{rainHint}</Text>
      </View>

      <View style={styles.adviceSection}>
        <Text style={styles.adviceBody}>{commuteAdvice}</Text>
      </View>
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
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
  },
  header: { gap: 2 },
  eyebrow: { fontSize: 12, fontWeight: '600', letterSpacing: 1, color: colors.accent, textTransform: 'uppercase' },
  city: { fontSize: 20, fontWeight: '700', color: colors.text },
  metrics: { flexDirection: 'row', gap: spacing.sm },
  metric: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    padding: spacing.md,
    gap: 4,
  },
  metricLabel: { fontSize: 12, color: colors.textMuted },
  metricValue: { fontSize: 16, fontWeight: '700', color: colors.primary },
  divider: { height: 1, backgroundColor: colors.borderWarm },
  adviceSection: { gap: 2 },
  adviceTitle: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
  adviceBody: { fontSize: 14, lineHeight: 21, color: colors.textSecondary },
});
