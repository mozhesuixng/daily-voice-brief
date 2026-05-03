export type RssSource = {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
};

export const RSS_SOURCES: RssSource[] = [
  {
    id: 'hn',
    name: 'Hacker News',
    url: 'https://hnrss.org/frontpage?count=5',
    enabled: true,
  },
  {
    id: 'jiqizhixin',
    name: '机器之心',
    url: 'https://www.jiqizhixin.com/rss',
    enabled: true,
  },
  {
    id: 'qbitai',
    name: '量子位',
    url: 'https://www.qbitai.com/feed',
    enabled: true,
  },
  {
    id: 'geekpark',
    name: '极客公园',
    url: 'https://www.geekpark.net/feed',
    enabled: true,
  },
  {
    id: 'infoq',
    name: 'InfoQ 中国',
    url: 'https://www.infoq.cn/feed',
    enabled: true,
  },
];
