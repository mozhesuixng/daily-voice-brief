import { Pressable, StyleSheet, Text, View } from 'react-native';

type SettingToggleProps = {
  label: string;
  description?: string;
  enabled: boolean;
  onToggle: (value: boolean) => void;
};

export function SettingToggle({
  label,
  description,
  enabled,
  onToggle,
}: SettingToggleProps) {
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
        accessibilityState={{ checked: enabled }}
      >
        <View style={[styles.thumb, enabled && styles.thumbOn]} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: '#fffaf4',
    borderColor: '#eadcc8',
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    padding: 16,
  },
  textGroup: {
    flex: 1,
    gap: 4,
  },
  label: {
    color: '#2f241b',
    fontSize: 15,
    fontWeight: '600',
  },
  description: {
    color: '#8c7260',
    fontSize: 13,
    lineHeight: 18,
  },
  track: {
    backgroundColor: '#dacbb8',
    borderRadius: 999,
    height: 30,
    justifyContent: 'center',
    paddingHorizontal: 2,
    width: 52,
  },
  trackOn: {
    backgroundColor: '#9a5317',
  },
  thumb: {
    backgroundColor: '#fffaf4',
    borderRadius: 999,
    height: 24,
    transform: [{ translateX: 2 }],
    width: 24,
  },
  thumbOn: {
    transform: [{ translateX: 24 }],
  },
});
