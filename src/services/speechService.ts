import * as Speech from 'expo-speech';

export type SpeechOptions = {
  rate?: number;
  pitch?: number;
  language?: string;
  onStart?: () => void;
  onDone?: () => void;
  onStopped?: () => void;
  onError?: (message: string) => void;
};

const DEFAULT_OPTIONS: Required<Pick<SpeechOptions, 'rate' | 'pitch' | 'language'>> = {
  rate: 0.9,
  pitch: 1.05,
  language: 'zh-CN',
};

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

export function stopSpeaking(): void {
  Speech.stop();
}

export async function isSpeakingAsync(): Promise<boolean> {
  return Speech.isSpeakingAsync();
}
