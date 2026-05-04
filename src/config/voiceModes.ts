export type VoiceMode = {
  id: string;
  name: string;
  rate: number;
  pitch: number;
  language: string;
};

const DEFAULT_MODE: VoiceMode = {
  id: 'warm_morning',
  name: '活力播报',
  rate: 1.05,
  pitch: 1.08,
  language: 'zh-CN',
};

export const VOICE_MODES: VoiceMode[] = [DEFAULT_MODE];

export const DEFAULT_VOICE_MODE_ID = 'warm_morning';

export function getVoiceModeById(_id?: string): VoiceMode {
  return DEFAULT_MODE;
}
