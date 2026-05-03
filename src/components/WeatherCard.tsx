import { StyleSheet, Text, View } from 'react-native';

type WeatherCardProps = {
  city: string;
  condition: string;
  temperatureRange: string;
  rainHint: string;
  commuteAdvice: string;
};

export function WeatherCard({
  city,
  condition,
  temperatureRange,
  rainHint,
  commuteAdvice,
}: WeatherCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>今日天气</Text>
        <Text style={styles.city}>{city}</Text>
      </View>

      <View style={styles.metricsRow}>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>天气状态</Text>
          <Text style={styles.metricValue}>{condition}</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>温度范围</Text>
          <Text style={styles.metricValue}>{temperatureRange}</Text>
        </View>
      </View>

      <View style={styles.noteBlock}>
        <Text style={styles.noteTitle}>降雨提示</Text>
        <Text style={styles.noteBody}>{rainHint}</Text>
      </View>

      <View style={styles.noteBlock}>
        <Text style={styles.noteTitle}>出行建议</Text>
        <Text style={styles.noteBody}>{commuteAdvice}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fffaf4',
    borderColor: '#eadcc8',
    borderRadius: 24,
    borderWidth: 1,
    gap: 14,
    padding: 18,
  },
  header: {
    gap: 4,
  },
  eyebrow: {
    color: '#9a5317',
    fontSize: 14,
    fontWeight: '700',
  },
  city: {
    color: '#2f241b',
    fontSize: 24,
    fontWeight: '700',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metric: {
    backgroundColor: '#f6efe6',
    borderRadius: 16,
    flex: 1,
    gap: 4,
    padding: 14,
  },
  metricLabel: {
    color: '#8c7257',
    fontSize: 13,
  },
  metricValue: {
    color: '#2f241b',
    fontSize: 16,
    fontWeight: '700',
  },
  noteBlock: {
    gap: 4,
  },
  noteTitle: {
    color: '#8c7257',
    fontSize: 13,
    fontWeight: '700',
  },
  noteBody: {
    color: '#40342a',
    fontSize: 15,
    lineHeight: 22,
  },
});
