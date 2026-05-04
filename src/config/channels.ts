export type ChannelId = 'ai_tech' | 'local_life' | 'weather' | 'finance' | 'health';

export type Channel = {
  id: ChannelId;
  name: string;
  description: string;
  defaultEnabled: boolean;
};

export const CHANNELS: Channel[] = [
  {
    id: 'weather',
    name: '天气与出行',
    description: '今日天气、出行提醒、穿衣建议',
    defaultEnabled: true,
  },
  {
    id: 'ai_tech',
    name: 'AI 科技热点',
    description: 'AI 行业动态、技术进展、产品发布',
    defaultEnabled: true,
  },
  {
    id: 'health',
    name: '健康与运动',
    description: '日常健康提醒、运动建议、饮食小贴士',
    defaultEnabled: true,
  },
  {
    id: 'local_life',
    name: '本地生活',
    description: '城市资讯、日常便利信息',
    defaultEnabled: false,
  },
  {
    id: 'finance',
    name: '财经消费',
    description: '消费提示、省钱小技巧',
    defaultEnabled: false,
  },
];

export const DEFAULT_CHANNEL_IDS: ChannelId[] = CHANNELS
  .filter((c) => c.defaultEnabled)
  .map((c) => c.id);
