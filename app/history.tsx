import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

const historyMock = [
  '2026-05-03｜晴天通勤版',
  '2026-05-02｜阴天简报版',
  '2026-05-01｜假日轻松版',
  '2026-04-30｜工作日高效版',
  '2026-04-29｜夜间电台版',
  '2026-04-28｜晨间温柔版',
  '2026-04-27｜极简助手版',
];

export default function HistoryScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>历史声报</Text>
        <Text style={styles.subtitle}>最近 7 天的 mock 声报列表会先放在这里，后续阶段再接本地缓存。</Text>

        {historyMock.map((item) => (
          <View key={item} style={styles.row}>
            <Text style={styles.rowText}>{item}</Text>
          </View>
        ))}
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
    gap: 12,
  },
  title: {
    color: '#2f241b',
    fontSize: 28,
    fontWeight: '700',
  },
  subtitle: {
    color: '#6d6156',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 6,
  },
  row: {
    backgroundColor: '#fffaf4',
    borderColor: '#eadcc8',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowText: {
    color: '#40342a',
    fontSize: 16,
  },
});
