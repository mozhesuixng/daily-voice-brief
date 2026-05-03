import type { NewsItem } from './news';
import type { WeatherSummary } from './weather';

export type DailyBrief = {
  id: string;
  date: string;
  cityName: string;
  weather: WeatherSummary;
  news: NewsItem[];
  advice: string;
  script: string;
  voiceModeId: string;
  musicId: string;
  createdAt: string;
};
