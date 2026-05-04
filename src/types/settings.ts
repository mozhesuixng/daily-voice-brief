export type WeatherLocation = {
  mode: 'manual' | 'gps';
  cityId?: string;
  cityName: string;
  latitude: number;
  longitude: number;
  timezone: string;
};

export type UserSettings = {
  cityId: string;
  cityName: string;
  voiceModeId: string;
  musicId: string;
  useAiPolish: boolean;
  maxNewsCount: number;
  voiceId?: string;
  enabledChannels?: string[];
  aiProvider?: string;
  aiApiKey?: string;
  aiBaseUrl?: string;
  aiModel?: string;
  weatherLocation?: WeatherLocation;
};
