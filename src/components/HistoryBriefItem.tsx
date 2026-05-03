import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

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
  date,
  city,
  weatherSummary,
  newsCount,
  adviceSummary,
  status,
  script,
  onPlay,
  isPlaying,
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
          <Text style={styles.label}>城市</Text>
          <Text style={styles.value}>{city}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.label}>天气</Text>
          <Text style={styles.value}>{weatherSummary}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.label}>AI 热点</Text>
          <Text style={styles.value}>{newsCount} 条</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.label}>今日建议</Text>
          <Text style={styles.value} numberOfLines={2}>{adviceSummary}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable onPress={() => setExpanded((v) => !v)} style={styles.actionButton}>
          <Text style={styles.actionText}>{expanded ? '收起文字稿' : '查看文字稿'}</Text>
        </Pressable>
        <Pressable
          onPress={onPlay}
          style={[styles.actionButton, isPlaying ? styles.stopButton : styles.playButton]}
        >
          <Text style={[styles.actionText, isPlaying ? styles.stopText : styles.playText]}>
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
    backgroundColor: '#fffaf4',
    borderColor: '#eadcc8',
    borderRadius: 20,
    borderWidth: 1,
    gap: 12,
    padding: 18,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  date: {
    color: '#2f241b',
    fontSize: 18,
    fontWeight: '700',
  },
  statusBadge: {
    backgroundColor: '#efe2d0',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusPlayable: {
    backgroundColor: '#dfeccf',
  },
  statusText: {
    color: '#5d4b3a',
    fontSize: 12,
    fontWeight: '600',
  },
  statusPlayableText: {
    color: '#4a6830',
  },
  details: {
    gap: 6,
  },
  detailRow: {
    flexDirection: 'row',
    gap: 8,
  },
  label: {
    color: '#8c7257',
    fontSize: 14,
    minWidth: 60,
  },
  value: {
    color: '#40342a',
    flex: 1,
    fontSize: 14,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 4,
  },
  actionButton: {
    borderColor: '#dcc6aa',
    borderRadius: 14,
    borderWidth: 1,
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  actionText: {
    color: '#7d5d40',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  playButton: {
    backgroundColor: '#9a5317',
    borderColor: '#9a5317',
  },
  playText: {
    color: '#fffaf4',
  },
  stopButton: {
    backgroundColor: '#c24a3a',
    borderColor: '#c24a3a',
  },
  stopText: {
    color: '#fffaf4',
  },
  scriptBox: {
    backgroundColor: '#f6efe6',
    borderRadius: 14,
    gap: 6,
    padding: 14,
  },
  scriptLabel: {
    color: '#9a5317',
    fontSize: 13,
    fontWeight: '700',
  },
  scriptContent: {
    color: '#40342a',
    fontSize: 14,
    lineHeight: 22,
  },
});
