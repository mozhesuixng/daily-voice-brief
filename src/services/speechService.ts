import * as Speech from 'expo-speech';
import { normalizeTextForSpeech } from '../utils/speechText';

export type SpeechOptions = {
  rate?: number;
  pitch?: number;
  volume?: number;
  language?: string;
  voice?: string;
  onStart?: () => void;
  onDone?: () => void;
  onStopped?: () => void;
  onError?: (message: string) => void;
};

export type SegmentsOptions = SpeechOptions & {
  pauseMs?: number;
};

const DEFAULT_RATE = 1.05;
const DEFAULT_PITCH = 1.08;
const DEFAULT_VOLUME = 0.95;
const DEFAULT_LANGUAGE = 'zh-CN';
const DEFAULT_PAUSE_MS = 460;

let segmentCancelled = false;
let bestVoiceId: string | null = null;
let voiceChecked = false;

async function ensureBestVoice(): Promise<string | null> {
  if (voiceChecked) return bestVoiceId;
  voiceChecked = true;

  try {
    const all = await Speech.getAvailableVoicesAsync();
    const zh = all.filter((v) => v.language.startsWith('zh'));

    if (zh.length === 0) {
      console.log('[TTS] 无可用中文语音');
      return null;
    }

    // Enhanced 优先，女性声线优先，短名优先
    const enhanced = zh.filter((v) => v.quality === 'Enhanced');
    const candidate = enhanced.length > 0 ? enhanced : zh;

    const femaleMarkers = ['女', 'female', 'woman', 'girl', 'xia', 'xiao', 'wan', 'mei', 'li', 'ya', 'na'];
    const isFemale = (v: Speech.Voice) =>
      femaleMarkers.some((m) => v.name.toLowerCase().includes(m) || v.identifier.toLowerCase().includes(m));

    const female = candidate.filter(isFemale);
    const target = female.length > 0 ? female : candidate;
    target.sort((a, b) => a.name.length - b.name.length);

    bestVoiceId = target[0].identifier;
    console.log('[TTS] 自动选择语音:', target[0].name, target[0].quality);
    return bestVoiceId;
  } catch {
    console.warn('[TTS] 获取语音列表失败');
    return null;
  }
}

function makeOpts(options?: SpeechOptions) {
  return {
    rate: options?.rate ?? DEFAULT_RATE,
    pitch: options?.pitch ?? DEFAULT_PITCH,
    language: options?.language ?? DEFAULT_LANGUAGE,
    volume: options?.volume ?? DEFAULT_VOLUME,
    voice: options?.voice || bestVoiceId || undefined,
  };
}

export async function preloadVoice(): Promise<void> {
  await ensureBestVoice();
}

export async function speakText(text: string, options?: SpeechOptions): Promise<void> {
  await ensureBestVoice();
  const opts = makeOpts(options);

  Speech.speak(text, {
    language: opts.language,
    rate: opts.rate,
    pitch: opts.pitch,
    voice: opts.voice,
    onStart: options?.onStart,
    onDone: options?.onDone,
    onStopped: options?.onStopped,
    onError: (event) => {
      options?.onError?.(event?.message ?? String(event));
    },
  });
}

export async function speakSegments(segments: string[], options?: SegmentsOptions): Promise<void> {
  await ensureBestVoice();
  segmentCancelled = false;

  const opts = makeOpts(options);
  const pauseMs = options?.pauseMs ?? DEFAULT_PAUSE_MS;

  let index = 0;

  function speakNext() {
    if (segmentCancelled) {
      options?.onStopped?.();
      return;
    }

    if (index >= segments.length) {
      options?.onDone?.();
      return;
    }

    const raw = segments[index];
    index++;

    const text = normalizeTextForSpeech(raw);

    if (!text) {
      speakNext();
      return;
    }

    Speech.speak(text, {
      language: opts.language,
      rate: opts.rate,
      pitch: opts.pitch,
      voice: opts.voice,
      onStart: index === 1 ? options?.onStart : undefined,
      onDone: () => {
        setTimeout(speakNext, pauseMs);
      },
      onStopped: () => {
        segmentCancelled = true;
        options?.onStopped?.();
      },
      onError: (event) => {
        console.warn('TTS 段落错误:', event?.message ?? String(event));
        setTimeout(speakNext, pauseMs);
      },
    });
  }

  speakNext();
}

export function stopSpeaking(): void {
  segmentCancelled = true;
  Speech.stop();
}

export async function isSpeakingAsync(): Promise<boolean> {
  return Speech.isSpeakingAsync();
}
