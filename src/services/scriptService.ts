import type { NewsItem } from '../types/news';
import type { UserSettings } from '../types/settings';
import type { WeatherSummary } from '../types/weather';
import { generateWeatherAdvice } from '../utils/weatherRules';
import { type ChannelId, DEFAULT_CHANNEL_IDS } from '../config/channels';
import { generateChannelsContent } from './channelService';

type ScriptInput = {
  date: string;
  cityName: string;
  weather: WeatherSummary;
  news: NewsItem[];
  settings: UserSettings;
};

function getEnabledChannels(settings: UserSettings): ChannelId[] {
  if (settings.enabledChannels && settings.enabledChannels.length > 0) {
    return settings.enabledChannels as ChannelId[];
  }
  return DEFAULT_CHANNEL_IDS;
}

export function generateDailyAdvice(weather: WeatherSummary, _news: NewsItem[]): string {
  return generateWeatherAdvice(weather);
}

export async function generateDailyScript(input: ScriptInput): Promise<string> {
  const { date, weather, news, settings } = input;
  const dateDisplay = formatDate(date);
  const channels = getEnabledChannels(settings);
  const aiConfig = settings.aiProvider && settings.aiProvider !== 'none' && settings.aiApiKey
    ? { provider: settings.aiProvider as any, apiKey: settings.aiApiKey, baseUrl: settings.aiBaseUrl, model: settings.aiModel }
    : undefined;
  const contents = await generateChannelsContent(channels, weather, news, aiConfig);

  const opening = `早上好，今天是${dateDisplay}。来，一起看看今天的每日声报。`;
  const parts = [opening];
  for (const ch of contents) parts.push(ch.body);
  parts.push('以上就是今天的全部内容了，祝你今天一切顺利，我们明天再见。');

  return parts.join('\n\n');
}

export async function generateDailyScriptSegments(input: ScriptInput): Promise<string[]> {
  const { date, weather, news, settings } = input;
  const dateDisplay = formatDate(date);
  const channels = getEnabledChannels(settings);
  const aiConfig = settings.aiProvider && settings.aiProvider !== 'none' && settings.aiApiKey
    ? { provider: settings.aiProvider as any, apiKey: settings.aiApiKey, baseUrl: settings.aiBaseUrl, model: settings.aiModel }
    : undefined;
  const contents = await generateChannelsContent(channels, weather, news, aiConfig);

  const segments: string[] = [];
  segments.push(`早上好，今天是${dateDisplay}。来，一起看看今天的每日声报。`);
  for (const ch of contents) segments.push(ch.body);
  segments.push('以上就是今天的全部内容了，祝你今天一切顺利，我们明天再见。');

  return segments;
}

function formatDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[0]}年${parseInt(parts[1], 10)}月${parseInt(parts[2], 10)}日`;
  }
  return dateStr;
}
