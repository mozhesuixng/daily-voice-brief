import { useCallback, useEffect, useRef } from 'react';
import { useAudioPlayer } from 'expo-audio';

const DEFAULT_VOLUME = 0.2;

export function useBackgroundMusic(source: number | null) {
  const player = useAudioPlayer(source ?? undefined);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!source) return;

    try {
      player.loop = true;
      player.volume = DEFAULT_VOLUME;
    } catch (e) {
      console.warn('背景音乐初始化失败:', e);
    }

    return () => {
      if (!mountedRef.current) {
        try {
          player.pause();
        } catch {
          // ignore cleanup errors
        }
      }
    };
  }, [player, source]);

  const play = useCallback(() => {
    if (!source) return;
    try {
      player.play();
    } catch (e) {
      console.warn('背景音乐播放失败:', e);
    }
  }, [player, source]);

  const stop = useCallback(() => {
    try {
      player.pause();
      player.seekTo(0).catch(() => {});
    } catch (e) {
      console.warn('背景音乐停止失败:', e);
    }
  }, [player]);

  return { play, stop };
}
