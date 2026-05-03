import { Pressable, StyleSheet, Text, View } from 'react-native';

export type PlayStatus = 'idle' | 'playing' | 'paused';

type PlayerControlsProps = {
  playStatus: PlayStatus;
  statusText: string;
  onPrimaryAction: () => void;
  onReset: () => void;
};

export function PlayerControls({
  playStatus,
  statusText,
  onPrimaryAction,
  onReset,
}: PlayerControlsProps) {
  const buttonText =
    playStatus === 'playing'
      ? '暂停今日声报'
      : playStatus === 'paused'
        ? '继续播放'
        : '播放今日声报';

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>今日播报</Text>
        <View style={[styles.statusPill, playStatus === 'playing' && styles.statusPlaying, playStatus === 'paused' && styles.statusPaused]}>
          <Text style={styles.statusText}>{statusText}</Text>
        </View>
      </View>

      <Text style={styles.helper}>
        当前是 mock 播放状态演示，不接真实 TTS，也不会播放真实音频。
      </Text>

      <Pressable onPress={onPrimaryAction} style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>{buttonText}</Text>
      </Pressable>

      <Pressable onPress={onReset} style={styles.secondaryButton}>
        <Text style={styles.secondaryButtonText}>重置状态</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff7ef',
    borderColor: '#e8d5be',
    borderRadius: 24,
    borderWidth: 1,
    gap: 12,
    padding: 18,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  eyebrow: {
    color: '#9a5317',
    fontSize: 14,
    fontWeight: '700',
  },
  statusPill: {
    backgroundColor: '#efe2d0',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statusPlaying: {
    backgroundColor: '#dfeccf',
  },
  statusPaused: {
    backgroundColor: '#f1dfcf',
  },
  statusText: {
    color: '#5d4b3a',
    fontSize: 12,
    fontWeight: '700',
  },
  helper: {
    color: '#6f6257',
    fontSize: 14,
    lineHeight: 21,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#9a5317',
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  primaryButtonText: {
    color: '#fffaf4',
    fontSize: 18,
    fontWeight: '700',
  },
  secondaryButton: {
    alignItems: 'center',
    borderColor: '#dcc6aa',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  secondaryButtonText: {
    color: '#7d5d40',
    fontSize: 14,
    fontWeight: '600',
  },
});
