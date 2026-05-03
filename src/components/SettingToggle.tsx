import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme/theme';

type SettingToggleProps = {
  label: string;
  description?: string;
  enabled: boolean;
  onToggle: (value: boolean) => void;
};

export function SettingToggle({ label, description, enabled, onToggle }: SettingToggleProps) {
  return (
    <View style={styles.container}>
      <View style={styles.textGroup}>
        <Text style={styles.label}>{label}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      <Pressable
        onPress={() => onToggle(!enabled)}
        style={[styles.track, enabled && styles.trackOn]}
        accessibilityRole="switch"
      >
        <View style={[styles.thumb, enabled && styles.thumbOn]} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    justifyContent: 'space-between',
  },
  textGroup: { flex: 1, gap: spacing.xs },
  label: { fontSize: 15, fontWeight: '600', color: colors.text },
  description: { fontSize: 12, lineHeight: 18, color: colors.textMuted },
  track: {
    width: 48, height: 28, borderRadius: 14,
    backgroundColor: colors.border, justifyContent: 'center', paddingHorizontal: 2,
  },
  trackOn: { backgroundColor: colors.accent },
  thumb: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: colors.surface,
    transform: [{ translateX: 2 }],
  },
  thumbOn: { transform: [{ translateX: 22 }] },
});
