import { XMLParser } from 'fast-xml-parser';

import type { NewsItem } from '../types/news';
import type { ChannelId } from '../config/channels';
import { mockNewsItems } from '../config/mockData';
import { RSS_SOURCES, type RssSource } from '../config/rssSources';
import { cleanAndDedup } from '../utils/newsCleaner';
import { getCachedNews, saveCachedNews, getCachedChannelNews, saveCachedChannelNews } from './storageService';

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '_',
  isArray: (name) => ['item', 'entry'].includes(name),
});

function parseRssDate(dateStr: string): Date | null {
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
}

function extractText(htmlOrText: string | undefined): string {
  if (!htmlOrText) return '';
  return htmlOrText.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 160);
}

function fetchWithTimeout(url: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  return fetch(url, { signal: controller.signal }).finally(() => clearTimeout(timer));
}

async function fetchSource(source: RssSource): Promise<NewsItem[]> {
  const response = await fetchWithTimeout(source.url, 8000);

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const xml = await response.text();
  const parsed = parser.parse(xml);

  // RSS 2.0
  if (parsed.rss?.channel?.item) {
    const items = parsed.rss.channel.item;
    return items.slice(0, 5).map((item: Record<string, unknown>, i: number) => ({
      id: `${source.id}-${i}-${Date.now()}`,
      title: String(item.title ?? '').trim().slice(0, 120),
      source: source.name,
      summary: extractText(item.description as string | undefined),
      url: String(item.link ?? ''),
      publishedAt: String(item.pubDate ?? ''),
    }));
  }

  // Atom
  if (parsed.feed?.entry) {
    const entries = parsed.feed.entry;
    return entries.slice(0, 5).map((entry: Record<string, unknown>, i: number) => {
      const link =
        typeof entry.link === 'object' && entry.link !== null
          ? (entry.link as Record<string, unknown>)._href ?? ''
          : String(entry.link ?? '');

      return {
        id: `${source.id}-${i}-${Date.now()}`,
        title: String(entry.title ?? '').trim().slice(0, 120),
        source: source.name,
        summary: extractText(
          (entry.summary as string) ?? (entry.content as string) ?? '',
        ),
        url: String(link),
        publishedAt: String(entry.published ?? entry.updated ?? ''),
      };
    });
  }

  throw new Error('无法解析的 RSS/Atom 格式');
}

export async function getLatestAiNews(maxCount = 3): Promise<NewsItem[]> {
  const results: NewsItem[] = [];

  for (const source of RSS_SOURCES) {
    if (!source.enabled || source.channel !== 'ai_tech') continue;

    try {
      const items = await fetchSource(source);
      results.push(...items);
    } catch (e) {
      console.warn(`RSS 源 ${source.name} 获取失败:`, e instanceof Error ? e.message : e);
    }
  }

  if (results.length === 0) {
    console.warn('所有 RSS 源获取失败，尝试新闻缓存');
    const cached = await getCachedNews();
    if (cached.length > 0) {
      console.log('使用缓存的新闻，共', cached.length, '条');
      return cached.slice(0, maxCount);
    }
    console.warn('无新闻缓存，使用 fallback');
    return mockNewsItems.slice(0, maxCount);
  }

  // 清洗 + 去重
  const cleaned = cleanAndDedup(results);

  cleaned.sort((a, b) => {
    const da = parseRssDate(a.publishedAt ?? '');
    const db = parseRssDate(b.publishedAt ?? '');
    if (da && db) return db.getTime() - da.getTime();
    if (da) return -1;
    if (db) return 1;
    return 0;
  });

  const top = cleaned.slice(0, Math.max(maxCount, 6));

  // 缓存成功的新闻（3天有效）
  await saveCachedNews(top);

  return top.slice(0, maxCount);
}

export async function getChannelNews(channel: ChannelId, maxCount = 2): Promise<NewsItem[]> {
  const sources = RSS_SOURCES.filter((s) => s.channel === channel && s.enabled);
  if (sources.length === 0) return [];

  const results: NewsItem[] = [];
  for (const source of sources) {
    try {
      const items = await fetchSource(source);
      results.push(...items);
    } catch (e) {
      console.warn(`RSS 源 ${source.name} 获取失败:`, e instanceof Error ? e.message : e);
    }
  }

  if (results.length === 0) {
    const cached = await getCachedChannelNews(channel);
    return cached.length > 0 ? cached.slice(0, maxCount) : [];
  }

  const cleaned = cleanAndDedup(results);
  const top = cleaned.slice(0, Math.max(maxCount, 4));
  await saveCachedChannelNews(channel, top);
  return top.slice(0, maxCount);
}
