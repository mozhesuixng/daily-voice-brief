import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

const weatherMock = {
  city: '东京',
  summary: '晴转多云，18°C - 24°C',
  tip: '出门温度舒适，午后注意补水。',
};

const newsMock = [
  '多家模型厂商继续推进端侧 AI 能力。',
  'AI Agent 工具链开始向轻量化协作演进。',
  '企业更关注 AI 产品的稳定落地与成本控制。',
];

const adviceMock = '今天适合先处理最重要的一件事，把节奏拉稳，再逐步推进其他安排。';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.eyebrow}>Daily Voice Brief</Text>
        <Text style={styles.title}>每日声报</Text>
        <Text style={styles.subtitle}>阶段 1 先使用 mock 数据搭建最小可运行页面。</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>今日天气</Text>
          <Text style={styles.cardHeadline}>{weatherMock.city}</Text>
          <Text style={styles.cardBody}>{weatherMock.summary}</Text>
          <Text style={styles.cardHint}>{weatherMock.tip}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>AI 热点</Text>
          {newsMock.map((item) => (
            <Text key={item} style={styles.listItem}>
              • {item}
            </Text>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>今日建议</Text>
          <Text style={styles.cardBody}>{adviceMock}</Text>
        </View>

        <Pressable style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>播放今日声报</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f6efe6',
  },
  container: {
    padding: 20,
    gap: 16,
  },
  eyebrow: {
    color: '#8f7d69',
    fontSize: 13,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: {
    color: '#2f241b',
    fontSize: 32,
    fontWeight: '700',
  },
  subtitle: {
    color: '#6d6156',
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    backgroundColor: '#fffaf4',
    borderColor: '#eadcc8',
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 8,
  },
  cardTitle: {
    color: '#9a5317',
    fontSize: 14,
    fontWeight: '700',
  },
  cardHeadline: {
    color: '#2f241b',
    fontSize: 22,
    fontWeight: '700',
  },
  cardBody: {
    color: '#40342a',
    fontSize: 16,
    lineHeight: 24,
  },
  cardHint: {
    color: '#77695e',
    fontSize: 14,
    lineHeight: 20,
  },
  listItem: {
    color: '#40342a',
    fontSize: 15,
    lineHeight: 24,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#9a5317',
    borderRadius: 18,
    marginTop: 8,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  primaryButtonText: {
    color: '#fffaf4',
    fontSize: 18,
    fontWeight: '700',
  },
});
