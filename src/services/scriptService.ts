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
  return generateWeatherAdvice(weather);
}

export function generateDailyScript(input: ScriptInput): string {
  const { date, cityName, weather, news, settings } = input;
  const topNews = selectTopNews(news, settings.maxNewsCount);
  const dateDisplay = formatDate(date);

  const opening = `早上好，今天是${dateDisplay}。我帮你快速整理了一下天气和几个值得关注的动态。`;

  const weatherBlock = `${cityName}今天${weather.weatherText}，气温在 ${weather.temperatureMin} 到 ${weather.temperatureMax} 度之间。${weather.summary}`;

  const weatherAdvice = generateWeatherAdvice(weather);

  let newsBlock = '';
  if (topNews.length > 0) {
    const lines = topNews.map((item) => `${item.title}。${item.summary}`);
    newsBlock = `接下来是几个值得关注的消息。${lines.join('。另外，')}`;
  } else {
    newsBlock = '今天 AI 热点暂未更新，可以稍后再来看看。';
  }

  const closing = '以上就是今天的全部内容了，希望你今天一切顺利，我们明天再见。';

  return `${opening}\n\n${weatherBlock}\n\n${weatherAdvice}\n\n${newsBlock}\n\n${closing}`;
}

export function generateDailyScriptSegments(input: ScriptInput): string[] {
  const { date, cityName, weather, news, settings } = input;
  const topNews = selectTopNews(news, settings.maxNewsCount);
  const dateDisplay = formatDate(date);

  const segments: string[] = [];

  // 开场
  segments.push(
    `早上好，今天是${dateDisplay}。我帮你快速整理了一下天气和几个值得关注的动态。`,
  );

  // 天气与出行
  segments.push(
    `${cityName}今天${weather.weatherText}，气温在 ${weather.temperatureMin} 到 ${weather.temperatureMax} 度。${generateWeatherAdvice(weather)}`,
  );

  // 新闻热点
  if (topNews.length > 0) {
    const newsIntro = topNews.length === 1
      ? '接下来是一条值得关注的消息。'
      : `接下来是 ${topNews.length} 条值得关注的消息。`;

    const newsParts = [newsIntro];
    for (const item of topNews) {
      newsParts.push(`${item.title}。${item.summary}`);
    }
    segments.push(newsParts.join('。'));
  } else {
    segments.push('今天 AI 热点暂未更新，晚些时候可以再回来看看。');
  }

  // 今日建议
  segments.push(
    `今天的建议是，${generateDailyAdvice(weather, news)}`,
  );

  // 结束语
  segments.push('以上就是今天的全部内容了，希望你今天一切顺利，我们明天再见。');

  return segments;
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
