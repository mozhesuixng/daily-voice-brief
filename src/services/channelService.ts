import type { NewsItem } from '../types/news';
import type { WeatherSummary } from '../types/weather';
import type { ChannelId } from '../config/channels';
import { generateWeatherAdvice } from '../utils/weatherRules';
import { generateNewsFocusAdvice } from '../utils/newsRules';
import { getChannelNews } from './rssService';
import { generateFullScript } from './aiService';
import type { AiProviderId } from '../config/aiProviders';

export type ChannelContent = {
  channelId: ChannelId;
  title: string;
  body: string;
};

function generateWeatherChannel(weather: WeatherSummary): ChannelContent {
  const advice = generateWeatherAdvice(weather);
  return {
    channelId: 'weather',
    title: '天气与出行',
    body: `${weather.cityName}今天${weather.weatherText}，气温${weather.temperatureMin}到${weather.temperatureMax}度。${advice}`,
  };
}

function generateAiTechChannel(news: NewsItem[]): ChannelContent {
  const focus = generateNewsFocusAdvice(news);
  if (news.length === 0) {
    return { channelId: 'ai_tech', title: 'AI 科技', body: '今天暂未抓取到 AI 热点，晚些时候再看看吧。' };
  }
  const lines = news.map((n) => `${n.title}。${n.summary}`);
  return { channelId: 'ai_tech', title: 'AI 科技热点', body: `${focus}。${lines.join('。另外，')}` };
}

function generateHealthChannel(weather: WeatherSummary, news?: NewsItem[]): ChannelContent {
  if (news && news.length > 0) {
    const l = news.map((n) => `${n.title}。${n.summary}`);
    return { channelId: 'health', title: '健康与运动', body: `今天的健康资讯。${l.join('。')}` };
  }
  const lines = ['今天的健康提醒。'];
  if (weather.temperatureMax >= 30) lines.push('气温较高，记得多喝水，避免中午长时间户外活动。');
  if (weather.temperatureMin <= 10) lines.push('早晚偏凉，注意保暖。');
  lines.push('抽空活动一下，哪怕站起来走五分钟也好。三餐定时，少油少盐。');
  return { channelId: 'health', title: '健康与运动', body: lines.join('') };
}

function generateLocalLifeChannel(weather: WeatherSummary, news?: NewsItem[]): ChannelContent {
  if (news && news.length > 0) {
    const l = news.map((n) => `${n.title}。${n.summary}`);
    return { channelId: 'local_life', title: '本地生活', body: `今天的本地资讯。${l.join('。')}` };
  }
  const lines = ['本地生活小贴士。'];
  if (weather.rainProbability >= 50) lines.push('降雨概率较高，出门记得带伞。');
  if (weather.temperatureMin <= 5) lines.push('气温偏低，骑车注意防寒。');
  lines.push('通勤路上可以听听播客或者今天的声报。');
  return { channelId: 'local_life', title: '本地生活', body: lines.join('') };
}

function generateFinanceChannel(news?: NewsItem[]): ChannelContent {
  if (news && news.length > 0) {
    const l = news.map((n) => `${n.title}。${n.summary}`);
    return { channelId: 'finance', title: '财经消费', body: `今天的财经资讯。${l.join('。')}` };
  }
  return { channelId: 'finance', title: '财经消费', body: '财经消费小贴士。理性消费，不冲动购物。关注日常支出，记账是个好习惯。' };
}

type AiConfig = {
  provider: AiProviderId; apiKey: string; baseUrl?: string; model?: string;
};

export async function generateChannelsContent(
  enabledChannels: ChannelId[],
  weather: WeatherSummary,
  aiNews: NewsItem[],
  ai?: AiConfig,
): Promise<ChannelContent[]> {
  // 并行抓取各频道 RSS
  const [healthNews, localNews, finNews] = await Promise.all([
    enabledChannels.includes('health') ? getChannelNews('health', 2).catch(() => [] as NewsItem[]) : Promise.resolve([] as NewsItem[]),
    enabledChannels.includes('local_life') ? getChannelNews('local_life', 2).catch(() => [] as NewsItem[]) : Promise.resolve([] as NewsItem[]),
    enabledChannels.includes('finance') ? getChannelNews('finance', 2).catch(() => [] as NewsItem[]) : Promise.resolve([] as NewsItem[]),
  ]);

  // 1. 先生成规则版内容
  const rawContents: ChannelContent[] = [];
  for (const id of enabledChannels) {
    switch (id) {
      case 'weather': rawContents.push(generateWeatherChannel(weather)); break;
      case 'ai_tech': rawContents.push(generateAiTechChannel(aiNews)); break;
      case 'health': rawContents.push(generateHealthChannel(weather, healthNews)); break;
      case 'local_life': rawContents.push(generateLocalLifeChannel(weather, localNews)); break;
      case 'finance': rawContents.push(generateFinanceChannel(finNews)); break;
    }
  }

  // 2. 如果 AI 可用，一次性改写全部
  const useAi = ai && ai.provider !== 'none' && ai.apiKey;
  if (useAi) {
    try {
      const bodyList = await generateFullScript(
        rawContents.map((c) => ({ name: c.title, content: c.body })),
        ai,
      );
      // 用 AI 结果替换
      for (let i = 0; i < rawContents.length && i < bodyList.length; i++) {
        rawContents[i] = { ...rawContents[i], body: bodyList[i] };
      }
    } catch { /* AI 失败保留规则版 */ }
  }

  return rawContents;
}
