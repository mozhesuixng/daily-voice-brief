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
  { id: 'dxy', name: '丁香园', url: 'https://www.dxy.cn/bbs/rss', channel: 'health', enabled: true },

  // 本地生活
  { id: 'thepaper', name: '澎湃新闻', url: 'https://www.thepaper.cn/rss_www.xml', channel: 'local_life', enabled: true },
  { id: 'ifeng', name: '凤凰网', url: 'https://www.ifeng.com/rss', channel: 'local_life', enabled: true },

  // 财经
  { id: 'caijing', name: '财经网', url: 'https://www.caijing.com.cn/rss.xml', channel: 'finance', enabled: true },
  { id: 'cls', name: '财联社', url: 'https://www.cls.cn/rss', channel: 'finance', enabled: true },
];
