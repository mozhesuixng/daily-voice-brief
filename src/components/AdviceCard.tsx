import { StyleSheet, Text, View } from 'react-native';

type AdviceCardProps = {
  advice: string;
};

export function AdviceCard({ advice }: AdviceCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>今日建议</Text>
      <Text style={styles.advice}>{advice}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fffaf4',
    borderColor: '#eadcc8',
    borderRadius: 24,
    borderWidth: 1,
    gap: 8,
    padding: 18,
  },
  eyebrow: {
    color: '#9a5317',
    fontSize: 14,
    fontWeight: '700',
  },
  advice: {
    color: '#3f3329',
    fontSize: 17,
    lineHeight: 25,
  },
});
