import * as Speech from 'expo-speech';
import { normalizeTextForSpeech } from '../utils/speechText';

export type SpeechOptions = {
  rate?: number;
  pitch?: number;
  language?: string;
  onStart?: () => void;
  onDone?: () => void;
  onStopped?: () => void;
  onError?: (message: string) => void;
};

export type SegmentsOptions = SpeechOptions & {
  pauseMs?: number;
};

const DEFAULT_OPTIONS: Required<Pick<SpeechOptions, 'rate' | 'pitch' | 'language'>> = {
  rate: 0.9,
  pitch: 1.05,
  language: 'zh-CN',
};

const DEFAULT_PAUSE_MS = 450;

let segmentCancelled = false;

export function speakText(text: string, options?: SpeechOptions): void {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  Speech.speak(text, {
    language: opts.language,
    rate: opts.rate,
    pitch: opts.pitch,
    onStart: opts.onStart,
    onDone: opts.onDone,
    onStopped: opts.onStopped,
    onError: (event) => {
      opts.onError?.(event?.message ?? String(event));
    },
  });
}

export function speakSegments(segments: string[], options?: SegmentsOptions): void {
  segmentCancelled = false;

  const opts = { ...DEFAULT_OPTIONS, ...options };
  const pauseMs = options?.pauseMs ?? DEFAULT_PAUSE_MS;

  let index = 0;

  function speakNext() {
    if (segmentCancelled) {
      opts.onStopped?.();
      return;
    }

    if (index >= segments.length) {
      opts.onDone?.();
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
      onStart: index === 1 ? opts.onStart : undefined,
      onDone: () => {
        setTimeout(speakNext, pauseMs);
      },
      onStopped: () => {
        segmentCancelled = true;
        opts.onStopped?.();
      },
      onError: (event) => {
        const msg = event?.message ?? String(event);
        console.warn('TTS 段落朗读错误:', msg);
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
