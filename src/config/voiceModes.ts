export type VoiceMode = {
  id: string;
  name: string;
  rate: number;
  pitch: number;
  language: string;
};

export const VOICE_MODES: VoiceMode[] = [
  { id: 'warm_morning', name: '温柔晨间', rate: 0.9, pitch: 1.05, language: 'zh-CN' },
  { id: 'professional', name: '专业简报', rate: 1.0, pitch: 1.0, language: 'zh-CN' },
  { id: 'minimal', name: '极简助手', rate: 1.1, pitch: 1.0, language: 'zh-CN' },
  { id: 'night_radio', name: '深夜电台', rate: 0.85, pitch: 0.95, language: 'zh-CN' },
  { id: 'energetic_commute', name: '元气通勤', rate: 1.05, pitch: 1.08, language: 'zh-CN' },
];

export const DEFAULT_VOICE_MODE_ID = 'warm_morning';

export function getVoiceModeById(id: string): VoiceMode {
  return VOICE_MODES.find((v) => v.id === id) ?? VOICE_MODES[0];
}
