import type { NewsItem } from '../types/news';
import type { WeatherSummary } from '../types/weather';
import type { ChannelId } from '../config/channels';
import { generateWeatherAdvice } from '../utils/weatherRules';
import { generateNewsFocusAdvice } from '../utils/newsRules';
import { getChannelNews } from './rssService';
import { generateWeatherAdviceAI, summarizeChannel } from './aiService';
import type { AiProviderId } from '../config/aiProviders';

type ChannelContent = {
  channelId: ChannelId;
  title: string;
  body: string;
};

export function generateWeatherChannel(weather: WeatherSummary): ChannelContent {
  const advice = generateWeatherAdvice(weather);
  return {
    channelId: 'weather',
    title: '天气与出行',
    body: `${weather.cityName}今天${weather.weatherText}，气温${weather.temperatureMin}到${weather.temperatureMax}度。${advice}`,
  };
}

export function generateAiTechChannel(news: NewsItem[]): ChannelContent {
  const focus = generateNewsFocusAdvice(news);
  if (news.length === 0) {
    return { channelId: 'ai_tech', title: 'AI 科技', body: '今天暂未抓取到 AI 热点，晚些时候再看看吧。' };
  }
  const lines = news.map((n) => `${n.title}。${n.summary}`);
  return {
    channelId: 'ai_tech',
    title: 'AI 科技热点',
    body: `${focus}。${lines.join('。另外，')}`,
  };
}

export function generateHealthChannel(weather: WeatherSummary, channelNews?: NewsItem[]): ChannelContent {
  if (channelNews && channelNews.length > 0) {
    const lines = channelNews.map((n) => `${n.title}。${n.summary}`);
    return { channelId: 'health', title: '健康与运动', body: `今天的健康资讯。${lines.join('。')}` };
  }
  return generateHealthChannelRules(weather);
}

function generateHealthChannelRules(weather: WeatherSummary): ChannelContent {
  const lines: string[] = [];
  lines.push('今天的健康提醒。');

  if (weather.temperatureMax >= 30) {
    lines.push('气温较高，记得多喝水，避免中午长时间户外活动。');
  }
  if (weather.temperatureMin <= 10) {
    lines.push('早晚偏凉，注意保暖，关节部位别受风。');
  }
  lines.push('建议今天抽空活动一下，哪怕站起来走五分钟也好。');
  lines.push('三餐定时，少油少盐，多吃蔬菜水果。');

  return { channelId: 'health', title: '健康与运动', body: lines.join('') };
}

export function generateLocalLifeChannel(weather: WeatherSummary, channelNews?: NewsItem[]): ChannelContent {
  if (channelNews && channelNews.length > 0) {
    const lines = channelNews.map((n) => `${n.title}。${n.summary}`);
    return { channelId: 'local_life', title: '本地生活', body: `今天的本地资讯。${lines.join('。')}` };
  }
  return generateLocalLifeChannelRules(weather);
}

function generateLocalLifeChannelRules(weather: WeatherSummary): ChannelContent {
  const lines: string[] = [];
  lines.push('本地生活小贴士。');

  if (weather.rainProbability >= 50) {
    lines.push('今天降雨概率较高，出门记得带伞，路面湿滑注意脚下。');
  }
  if (weather.temperatureMin <= 5) {
    lines.push('气温偏低，骑车出行的朋友注意防寒挡风。');
  }
  lines.push('通勤路上可以听听播客或者今天的声报回顾。');

  return { channelId: 'local_life', title: '本地生活', body: lines.join('') };
}

export function generateFinanceChannel(channelNews?: NewsItem[]): ChannelContent {
  if (channelNews && channelNews.length > 0) {
    const lines = channelNews.map((n) => `${n.title}。${n.summary}`);
    return { channelId: 'finance', title: '财经消费', body: `今天的财经资讯。${lines.join('。')}` };
  }
  return generateFinanceChannelRules();
}

function generateFinanceChannelRules(): ChannelContent {
  const lines: string[] = [];
  lines.push('财经消费小贴士。');
  lines.push('理性消费，不冲动购物。');
  lines.push('关注日常支出，记账是个好习惯。');
  lines.push('有闲钱的话，可以考虑定投或储蓄，养成长期理财习惯。');

  return { channelId: 'finance', title: '财经消费', body: lines.join('') };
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
  const contents: ChannelContent[] = [];

  const [healthNews, localNews, finNews] = await Promise.all([
    enabledChannels.includes('health') ? getChannelNews('health', 2).catch(() => [] as NewsItem[]) : Promise.resolve([] as NewsItem[]),
    enabledChannels.includes('local_life') ? getChannelNews('local_life', 2).catch(() => [] as NewsItem[]) : Promise.resolve([] as NewsItem[]),
    enabledChannels.includes('finance') ? getChannelNews('finance', 2).catch(() => [] as NewsItem[]) : Promise.resolve([] as NewsItem[]),
  ]);

  const useAi = ai && ai.provider !== 'none' && ai.apiKey;

  for (const id of enabledChannels) {
    let content: ChannelContent;
    switch (id) {
      case 'weather': {
        content = generateWeatherChannel(weather);
        if (useAi) {
          const aiAdvice = await generateWeatherAdviceAI(weather, ai).catch(() => '');
          if (aiAdvice) content.body = aiAdvice;
        }
        break;
      }
      case 'ai_tech': {
        content = generateAiTechChannel(aiNews);
        if (useAi) {
          const summary = await summarizeChannel('AI科技', content.body, ai).catch(() => '');
          if (summary) content.body = summary;
        }
        break;
      }
      case 'health': {
        content = generateHealthChannel(weather, healthNews);
        if (useAi) {
          const summary = await summarizeChannel('健康运动', content.body, ai).catch(() => '');
          if (summary) content.body = summary;
        }
        break;
      }
      case 'local_life': {
        content = generateLocalLifeChannel(weather, localNews);
        if (useAi) {
          const summary = await summarizeChannel('本地生活', content.body, ai).catch(() => '');
          if (summary) content.body = summary;
        }
        break;
      }
      case 'finance': {
        content = generateFinanceChannel(finNews);
        if (useAi) {
          const summary = await summarizeChannel('财经消费', content.body, ai).catch(() => '');
          if (summary) content.body = summary;
        }
        break;
      }
      default:
        continue;
    }
    contents.push(content);
  }

  return contents;
}
