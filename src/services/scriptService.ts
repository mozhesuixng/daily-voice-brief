import type { NewsItem } from '../types/news';
import type { UserSettings } from '../types/settings';
import type { WeatherSummary } from '../types/weather';
import { generateWeatherAdvice } from '../utils/weatherRules';
import { selectTopNews } from '../utils/newsRules';

type ScriptInput = {
  date: string;
  cityName: string;
  weather: WeatherSummary;
  news: NewsItem[];
  settings: UserSettings;
};

export function generateDailyAdvice(weather: WeatherSummary, _news: NewsItem[]): string {
  const weatherAdvice = generateWeatherAdvice(weather);

  return weatherAdvice;
}

export function generateDailyScript(input: ScriptInput): string {
  const { date, cityName, weather, news, settings } = input;

  const topNews = selectTopNews(news, settings.maxNewsCount);
  const dateDisplay = formatDate(date);

  const opening = `早上好，这里是你的每日声报。今天是${dateDisplay}。`;

  const weatherBlock = `今天${cityName}天气${weather.weatherText}，气温在 ${weather.temperatureMin} 到 ${weather.temperatureMax} 度之间。${weather.summary}`;

  const weatherAdvice = generateWeatherAdvice(weather);

  let newsBlock = '';
  if (topNews.length > 0) {
    const lines = topNews.map(
      (item, i) => `第${i + 1}条，${item.title}。${item.summary}`,
    );
    newsBlock = `AI 热点方面，今天共有 ${topNews.length} 条值得关注的内容。${lines.join('。')}`;
  } else {
    newsBlock = '今天 AI 热点暂未更新，可以稍后再来看看。';
  }

  const closing = '希望你今天一切顺利，我们明天再见。';

  return `${opening}\n\n${weatherBlock}\n\n${weatherAdvice}\n\n${newsBlock}\n\n${closing}`;
}

function formatDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const year = parts[0];
    const month = parseInt(parts[1], 10);
    const day = parseInt(parts[2], 10);
    return `${year}年${month}月${day}日`;
  }
  return dateStr;
}
