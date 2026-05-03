import { SafeAreaView, StyleSheet, Text, View } from 'react-native';

const settingsMock = [
  { label: '城市选择', value: '东京（mock）' },
  { label: '播报模式', value: '温柔晨间（mock）' },
  { label: '背景音乐', value: 'morning_lofi（mock）' },
];

export default function SettingsScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>设置</Text>
        <Text style={styles.subtitle}>当前页面只展示 mock 配置项，后续阶段再接入真实设置与本地存储。</Text>

        {settingsMock.map((item) => (
          <View key={item.label} style={styles.card}>
            <Text style={styles.label}>{item.label}</Text>
            <Text style={styles.value}>{item.value}</Text>
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f6efe6',
  },
  container: {
    flex: 1,
    gap: 14,
    padding: 20,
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
  card: {
    backgroundColor: '#fffaf4',
    borderColor: '#eadcc8',
    borderRadius: 18,
    borderWidth: 1,
    gap: 6,
    padding: 16,
  },
  label: {
    color: '#9a5317',
    fontSize: 14,
    fontWeight: '700',
  },
  value: {
    color: '#40342a',
    fontSize: 17,
  },
});
