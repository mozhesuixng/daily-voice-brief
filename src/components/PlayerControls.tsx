import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../theme/theme';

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
  const isPlaying = playStatus === 'playing';

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>今日播报</Text>

      <Pressable onPress={onPrimaryAction} style={styles.playBtn}>
        <View style={[styles.playInner, isPlaying && styles.playInnerActive]}>
          <View style={[styles.playIcon, isPlaying && styles.playIconStop]} />
        </View>
      </Pressable>

      <Text style={[styles.statusLabel, isPlaying && styles.statusLabelActive]}>
        {statusText}
      </Text>

      <Pressable onPress={onReset} style={styles.resetBtn}>
        <Text style={styles.resetText}>重置状态</Text>
      </Pressable>
    </View>
  );
}

const PLAY_SIZE = 72;

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    gap: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 1.5,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  playBtn: {
    width: PLAY_SIZE,
    height: PLAY_SIZE,
    borderRadius: PLAY_SIZE / 2,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
  playInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playInnerActive: {
    backgroundColor: colors.accentSoft,
  },
  playIcon: {
    width: 0,
    height: 0,
    borderTopWidth: 14,
    borderBottomWidth: 14,
    borderLeftWidth: 22,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: colors.accent,
    marginLeft: 4,
  },
  playIconStop: {
    width: 18,
    height: 18,
    borderWidth: 0,
    borderRadius: 3,
    backgroundColor: colors.accent,
    marginLeft: 0,
  },
  statusLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
  statusLabelActive: {
    color: colors.playingGreen,
  },
  resetBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  resetText: {
    fontSize: 13,
    color: colors.textMuted,
  },
});
