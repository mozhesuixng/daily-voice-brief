export type MusicOption = {
  id: string;
  name: string;
};

export const MUSIC_OPTIONS: MusicOption[] = [
  { id: 'none', name: '关闭' },
  { id: 'morning_lofi', name: '清晨 Lo-fi' },
  // TODO: 将 commute_beat.mp3 / night_calm.mp3 放入 assets/music/ 后可启用
  // { id: 'commute_beat', name: '通勤节奏' },
  // { id: 'night_calm', name: '夜间舒缓' },
];

export const DEFAULT_MUSIC_ID = 'morning_lofi';

export function isMusicEnabled(musicId: string): boolean {
  return musicId !== 'none';
}
