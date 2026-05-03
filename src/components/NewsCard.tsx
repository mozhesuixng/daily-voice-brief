import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadows, spacing } from '../theme/theme';

export type NewsItem = {
  title: string;
  source: string;
  summary: string;
};

type NewsCardProps = { items: NewsItem[] };

export function NewsCard({ items }: NewsCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>今日热点</Text>
      {items.map((item, index) => (
        <View key={`${item.source}-${item.title}`} style={[styles.item, index === items.length - 1 && styles.itemLast]}>
          <View style={styles.itemHeader}>
            <Text style={styles.itemTitle}>{item.title}</Text>
            <View style={styles.sourceBadge}>
              <Text style={styles.sourceText}>{item.source}</Text>
            </View>
          </View>
          <Text style={styles.itemSummary}>{item.summary}</Text>
        </View>
      ))}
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
  eyebrow: { fontSize: 12, fontWeight: '600', letterSpacing: 1, color: colors.accent, textTransform: 'uppercase' },
  item: {
    gap: spacing.xs,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderWarm,
  },
  itemLast: { borderBottomWidth: 0, paddingBottom: 0 },
  itemHeader: { gap: spacing.xs },
  itemTitle: { fontSize: 16, fontWeight: '700', color: colors.text, lineHeight: 22 },
  sourceBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  sourceText: { fontSize: 11, fontWeight: '600', color: colors.primary },
  itemSummary: { fontSize: 14, lineHeight: 21, color: colors.textSecondary },
});
