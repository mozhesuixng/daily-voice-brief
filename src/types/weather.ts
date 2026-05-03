export type WeatherSummary = {
  cityName: string;
  weatherText: string;
  temperatureMin: number;
  temperatureMax: number;
  rainProbability: number;
  windSpeed?: number;
  summary: string;
  advice: string;
};
