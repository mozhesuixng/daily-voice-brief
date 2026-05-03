// 背景音乐资源映射。
// 将 mp3 放入 assets/music/ 后在此处添加 require。
// 如果某个 mp3 被删除，将对应值改为 null 即可禁用，TTS 不受影响。
//
// 可用的音乐文件：
//   assets/music/morning_lofi.mp3   (当前使用)
//   assets/music/commute_beat.mp3   (TODO: 手动放入)
//   assets/music/night_calm.mp3     (TODO: 手动放入)

let morningLofi: number | null = null;

try {
  morningLofi = require('../../assets/music/morning_lofi.mp3');
} catch {
  console.warn(
    'assets/music/morning_lofi.mp3 未找到，背景音乐已禁用。' +
      'TTS 播报不受影响。放入 mp3 文件后可恢复音乐功能。',
  );
}

export const MUSIC_SOURCES = {
  morningLofi,
} as const;

export const DEFAULT_MUSIC_SOURCE: number | null = MUSIC_SOURCES.morningLofi;
