import { Pressable, StyleSheet, Text, View } from 'react-native';

type ScriptPreviewProps = {
  expanded: boolean;
  script: string;
  onToggle: () => void;
};

export function ScriptPreview({ expanded, script, onToggle }: ScriptPreviewProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.eyebrow}>查看文字稿</Text>
          <Text style={styles.description}>先用展开区域展示 mock 播报稿，后续阶段再接真实生成逻辑。</Text>
        </View>
        <Pressable onPress={onToggle} style={styles.toggleButton}>
          <Text style={styles.toggleButtonText}>{expanded ? '收起' : '展开'}</Text>
        </Pressable>
      </View>

      {expanded ? (
        <View style={styles.scriptBox}>
          <Text style={styles.scriptText}>{script}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fffaf4',
    borderColor: '#eadcc8',
    borderRadius: 24,
    borderWidth: 1,
    gap: 12,
    padding: 18,
  },
  header: {
    gap: 12,
  },
  headerText: {
    gap: 6,
  },
  eyebrow: {
    color: '#9a5317',
    fontSize: 14,
    fontWeight: '700',
  },
  description: {
    color: '#4f4338',
    fontSize: 14,
    lineHeight: 21,
  },
  toggleButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#efe2d0',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  toggleButtonText: {
    color: '#6d4c31',
    fontSize: 14,
    fontWeight: '700',
  },
  scriptBox: {
    backgroundColor: '#f7f0e7',
    borderRadius: 16,
    padding: 14,
  },
  scriptText: {
    color: '#3f3329',
    fontSize: 14,
    lineHeight: 22,
  },
});
