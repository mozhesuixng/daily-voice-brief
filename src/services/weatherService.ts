import type { WeatherSummary } from '../types/weather';
import type { City } from '../config/cities';
import { generateWeatherAdvice } from '../utils/weatherRules';

const OPEN_METEO_FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

type DailyForecast = {
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_probability_max: number[];
  weather_code: number[];
  wind_speed_10m_max: number[];
};

function wmoWeatherCodeToText(code: number): string {
  switch (code) {
    case 0:
      return '晴朗';
    case 1:
      return '大部晴朗';
    case 2:
      return '多云';
    case 3:
      return '阴天';
    case 45:
    case 48:
      return '有雾';
    case 51:
    case 53:
    case 55:
      return '毛毛雨';
    case 61:
    case 63:
    case 65:
      return '有雨';
    case 66:
    case 67:
      return '冻雨';
    case 71:
    case 73:
    case 75:
      return '有雪';
    case 80:
    case 81:
    case 82:
      return '阵雨';
    case 85:
    case 86:
      return '阵雪';
    case 95:
      return '雷阵雨';
    case 96:
    case 99:
      return '雷暴冰雹';
    default:
      return '多云';
  }
}

function buildWeatherSummary(city: City, daily: DailyForecast): WeatherSummary {
  const tempMin = Math.round(daily.temperature_2m_min[0]);
  const tempMax = Math.round(daily.temperature_2m_max[0]);
  const rainProb = daily.precipitation_probability_max[0] ?? 0;
  const windSpeed = daily.wind_speed_10m_max[0] ?? 0;
  const weatherCode = daily.weather_code[0] ?? 2;
  const weatherText = wmoWeatherCodeToText(weatherCode);

  const summary = `${city.name}今日${weatherText}，气温 ${tempMin} 到 ${tempMax} 度。`;

  const weatherData: WeatherSummary = {
    cityName: city.name,
    weatherText,
    temperatureMin: tempMin,
    temperatureMax: tempMax,
    rainProbability: rainProb,
    windSpeed,
    summary,
    advice: '',
  };

  weatherData.advice = generateWeatherAdvice(weatherData);

  return weatherData;
}

export async function getTodayWeather(city: City): Promise<WeatherSummary> {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code,wind_speed_10m_max',
    timezone: city.timezone,
    forecast_days: '1',
  });

  const url = `${OPEN_METEO_FORECAST_URL}?${params.toString()}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Open-Meteo 请求失败: HTTP ${response.status}`);
  }

  const json = await response.json();

  if (!json.daily) {
    throw new Error('Open-Meteo 返回数据格式异常');
  }

  return buildWeatherSummary(city, json.daily as DailyForecast);
}
