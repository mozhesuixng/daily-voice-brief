import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadows, spacing } from '../theme/theme';

type HistoryBriefItemProps = {
  date: string;
  city: string;
  weatherSummary: string;
  newsCount: number;
  adviceSummary: string;
  status: 'generated' | 'playable';
  script: string;
  onPlay: () => void;
  isPlaying?: boolean;
};

export function HistoryBriefItem({
  date, city, weatherSummary, newsCount, adviceSummary, status, script, onPlay, isPlaying,
}: HistoryBriefItemProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.date}>{date}</Text>
        <View style={[styles.statusBadge, status === 'playable' && styles.statusPlayable]}>
          <Text style={[styles.statusText, status === 'playable' && styles.statusPlayableText]}>
            {status === 'playable' ? '可播放' : '已生成'}
          </Text>
        </View>
      </View>

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Text style={styles.label}>城市</Text><Text style={styles.value}>{city}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.label}>天气</Text><Text style={styles.value}>{weatherSummary}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.label}>热点</Text><Text style={styles.value}>{newsCount} 条</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.label}>建议</Text><Text style={styles.value} numberOfLines={2}>{adviceSummary}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable onPress={() => setExpanded((v) => !v)} style={styles.actionBtn}>
          <Text style={styles.actionText}>{expanded ? '收起文字稿' : '查看文字稿'}</Text>
        </Pressable>
        <Pressable onPress={onPlay} style={[styles.actionBtn, isPlaying ? styles.stopBtn : styles.playBtn]}>
          <Text style={[styles.actionText, (isPlaying || true) && styles.playText]}>
            {isPlaying ? '停止播放' : '重新播放'}
          </Text>
        </Pressable>
      </View>

      {expanded && (
        <View style={styles.scriptBox}>
          <Text style={styles.scriptLabel}>播报文字稿</Text>
          <Text style={styles.scriptContent}>{script}</Text>
        </View>
      )}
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
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { fontSize: 17, fontWeight: '700', color: colors.text },
  statusBadge: { backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  statusPlayable: { backgroundColor: colors.accentSoft },
  statusText: { fontSize: 11, fontWeight: '600', color: colors.primary },
  statusPlayableText: { color: colors.warning },
  details: { gap: spacing.xs },
  detailRow: { flexDirection: 'row', gap: spacing.sm },
  label: { fontSize: 13, color: colors.textMuted, minWidth: 52 },
  value: { fontSize: 13, color: colors.text, flex: 1 },
  actions: { flexDirection: 'row', gap: spacing.sm, paddingTop: spacing.xs },
  actionBtn: { flex: 1, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, paddingVertical: 10 },
  actionText: { fontSize: 13, fontWeight: '600', textAlign: 'center', color: colors.textSecondary },
  playBtn: { backgroundColor: colors.primary, borderColor: colors.primary },
  stopBtn: { backgroundColor: colors.danger, borderColor: colors.danger },
  playText: { color: colors.surface },
  scriptBox: { backgroundColor: colors.background, borderRadius: radius.sm, padding: spacing.md, gap: spacing.xs },
  scriptLabel: { fontSize: 12, fontWeight: '700', color: colors.accent },
  scriptContent: { fontSize: 14, lineHeight: 22, color: colors.text },
});
