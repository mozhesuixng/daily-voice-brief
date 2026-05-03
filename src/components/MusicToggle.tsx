import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

type MusicToggleProps = {
  enabled: boolean;
  onToggle: (value: boolean) => void;
};

export function MusicToggle({ enabled, onToggle }: MusicToggleProps) {
  return (
    <Pressable onPress={() => onToggle(!enabled)} style={styles.card}>
      <View style={styles.textBlock}>
        <Text style={styles.eyebrow}>背景音乐</Text>
        <Text style={styles.body}>只演示开关状态，不播放真实 mp3，也不依赖本地音乐文件是否存在。</Text>
      </View>
      <Switch
        value={enabled}
        onValueChange={onToggle}
        trackColor={{ false: '#d6c8b8', true: '#b88b5a' }}
        thumbColor="#fffaf4"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: '#fffaf4',
    borderColor: '#eadcc8',
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    padding: 18,
  },
  textBlock: {
    flex: 1,
    gap: 6,
  },
  eyebrow: {
    color: '#9a5317',
    fontSize: 14,
    fontWeight: '700',
  },
  body: {
    color: '#4f4338',
    fontSize: 14,
    lineHeight: 21,
  },
});
