import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme/theme';

type MusicToggleProps = {
  enabled: boolean;
  onToggle: (value: boolean) => void;
};

export function MusicToggle({ enabled, onToggle }: MusicToggleProps) {
  return (
    <Pressable onPress={() => onToggle(!enabled)} style={styles.row}>
      <View style={styles.indicator}>
        <View style={[styles.dot, enabled && styles.dotOn]} />
        <View style={[styles.wave1, enabled && styles.waveActive]} />
        <View style={[styles.wave2, enabled && styles.waveActive]} />
      </View>
      <View style={styles.textBlock}>
        <Text style={styles.label}>背景音乐</Text>
        <Text style={styles.body}>{enabled ? '电台模式已开启' : '电台模式已关闭'}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  indicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.border,
    zIndex: 2,
  },
  dotOn: {
    backgroundColor: colors.accent,
  },
  wave1: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  wave2: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  waveActive: {
    borderColor: colors.accentSoft,
  },
  textBlock: { flex: 1, gap: 2 },
  label: { fontSize: 14, fontWeight: '600', color: colors.text },
  body: { fontSize: 12, color: colors.textMuted },
});
