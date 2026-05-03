import type { WeatherSummary } from '../types/weather';

export function generateWeatherAdvice(weather: WeatherSummary): string {
  const parts: string[] = [];

  if (weather.rainProbability >= 50) {
    parts.push('今天降雨概率较高，建议带伞出门');
  }

  if (weather.temperatureMax >= 30) {
    parts.push('气温较高，记得防晒和补水');
  }

  if (weather.temperatureMin <= 10) {
    parts.push('早晚较凉，建议加件外套');
  }

  if (weather.windSpeed !== undefined && weather.windSpeed >= 20) {
    parts.push('风力较大，出行注意防风');
  }

  if (parts.length === 0) {
    return '今天天气不错，适合轻装出行，通勤路上可以放松心情慢慢走。';
  }

  return parts.join('。') + '。';
}
