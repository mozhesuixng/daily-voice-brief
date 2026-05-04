import type { ChannelId } from './channels';

export type RssSource = {
  id: string;
  name: string;
  url: string;
  channel: ChannelId;
  enabled: boolean;
};

export const RSS_SOURCES: RssSource[] = [
  // AI / 科技
  { id: 'jiqizhixin', name: '机器之心', url: 'https://www.jiqizhixin.com/rss', channel: 'ai_tech', enabled: true },
  { id: 'qbitai', name: '量子位', url: 'https://www.qbitai.com/feed', channel: 'ai_tech', enabled: true },
  { id: 'geekpark', name: '极客公园', url: 'https://www.geekpark.net/feed', channel: 'ai_tech', enabled: true },
  { id: 'hn', name: 'Hacker News', url: 'https://hnrss.org/frontpage?count=5', channel: 'ai_tech', enabled: true },

  // 健康
  { id: '39health', name: '39健康网', url: 'https://www.39.net/rss', channel: 'health', enabled: true },

  // 本地生活（36氪本地频道 + 少数派）
  { id: '36kr', name: '36氪', url: 'https://36kr.com/feed', channel: 'local_life', enabled: true },
  { id: 'sspai', name: '少数派', url: 'https://sspai.com/feed', channel: 'local_life', enabled: true },

  // 财经
  { id: 'cls', name: '财联社', url: 'https://www.cls.cn/depth/feed', channel: 'finance', enabled: true },
  { id: 'wallstreetcn', name: '华尔街见闻', url: 'https://wallstreetcn.com/feed', channel: 'finance', enabled: true },
];
