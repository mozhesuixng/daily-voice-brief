import type { NewsItem } from '../types/news';
import { translateEnTerms } from '../config/enTerms';

// 完全去除 HTML
function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#?\w+;/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// 清洗标题
function cleanTitle(title: string): string {
  let t = stripHtml(title);
  // 去掉来源前缀 [xx]、【xx】
  t = t.replace(/^[\[【].+?[\]】]\s*/g, '');
  // 翻译英文术语
  t = translateEnTerms(t);
  // 截断过长标题
  if (t.length > 100) t = t.slice(0, 97) + '...';
  return t || '未命名';
}

// 清洗摘要
function cleanSummary(summary: string): string {
  let s = stripHtml(summary);
  s = translateEnTerms(s);
  if (s.length > 200) s = s.slice(0, 197) + '...';
  return s || '暂无摘要';
}

// 计算两条新闻的标题相似度（简单Jaccard）
function titleSimilarity(a: string, b: string): number {
  const wordsA = new Set(a.toLowerCase().split(/[\s,，。、；：！？]+/).filter(Boolean));
  const wordsB = new Set(b.toLowerCase().split(/[\s,，。、；：！？]+/).filter(Boolean));
  const intersection = [...wordsA].filter((w) => wordsB.has(w)).length;
  const union = new Set([...wordsA, ...wordsB]).size;
  return union === 0 ? 0 : intersection / union;
}

// 去重：相似度 > 0.4 视为重复
export function dedupNews(items: NewsItem[]): NewsItem[] {
  const result: NewsItem[] = [];
  for (const item of items) {
    const isDup = result.some(
      (r) => titleSimilarity(r.title, item.title) > 0.4,
    );
    if (!isDup) result.push(item);
  }
  return result;
}

// 清洗单条新闻
export function cleanNewsItem(item: NewsItem): NewsItem {
  return {
    ...item,
    title: cleanTitle(item.title),
    summary: cleanSummary(item.summary),
  };
}

// 批量清洗 + 去重
export function cleanAndDedup(items: NewsItem[]): NewsItem[] {
  const cleaned = items.map(cleanNewsItem);
  return dedupNews(cleaned);
}
