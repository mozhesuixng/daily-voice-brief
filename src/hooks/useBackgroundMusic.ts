import { useCallback, useEffect, useRef } from 'react';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

const DEFAULT_VOLUME = 0.2;

export function useBackgroundMusic(source: number | null) {
  const playerRef = useRef<AudioPlayer | null>(null);
  const testPlayerRef = useRef<AudioPlayer | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (!source) return;
    try {
      const player = createAudioPlayer(source);
      player.loop = true;
      player.volume = DEFAULT_VOLUME;
      playerRef.current = player;
    } catch (e) {
      console.warn('背景音乐初始化失败:', e);
    }
    return () => {
      try { playerRef.current?.pause(); } catch { /* */ }
    };
  }, [source]);

  const play = useCallback(() => {
    try { playerRef.current?.play(); } catch { /* */ }
  }, []);

  const stop = useCallback(() => {
    try {
      playerRef.current?.pause();
      playerRef.current?.seekTo(0).catch(() => {});
    } catch { /* */ }
    try {
      testPlayerRef.current?.pause();
      testPlayerRef.current = null;
    } catch { /* */ }
  }, []);

  const playTest = useCallback((uriOrModule: string | number) => {
    try { testPlayerRef.current?.pause(); } catch { /* */ }
    try {
      const player = createAudioPlayer(typeof uriOrModule === 'number' ? uriOrModule : { uri: uriOrModule });
      player.volume = 0.5;
      player.loop = false;
      player.play();
      testPlayerRef.current = player;
    } catch { /* */ }
  }, []);

  const stopTest = useCallback(() => {
    try {
      testPlayerRef.current?.pause();
      testPlayerRef.current = null;
    } catch { /* */ }
  }, []);

  return { play, stop, playTest, stopTest };
}
