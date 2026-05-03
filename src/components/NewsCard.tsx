import { StyleSheet, Text, View } from 'react-native';

export type NewsItem = {
  title: string;
  source: string;
  summary: string;
};

type NewsCardProps = {
  items: NewsItem[];
};

export function NewsCard({ items }: NewsCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>AI 热点</Text>

      {items.map((item, index) => (
        <View key={`${item.source}-${item.title}`} style={[styles.newsItem, index === items.length - 1 && styles.lastItem]}>
          <View style={styles.newsHeader}>
            <Text style={styles.newsTitle}>{item.title}</Text>
            <Text style={styles.newsSource}>{item.source}</Text>
          </View>
          <Text style={styles.newsSummary}>{item.summary}</Text>
        </View>
      ))}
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
  eyebrow: {
    color: '#9a5317',
    fontSize: 14,
    fontWeight: '700',
  },
  newsItem: {
    borderBottomColor: '#efe2d0',
    borderBottomWidth: 1,
    gap: 6,
    paddingBottom: 14,
  },
  lastItem: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  newsHeader: {
    gap: 4,
  },
  newsTitle: {
    color: '#2f241b',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  newsSource: {
    color: '#8c7257',
    fontSize: 13,
  },
  newsSummary: {
    color: '#4f4338',
    fontSize: 14,
    lineHeight: 21,
  },
});
