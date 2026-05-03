import type { NewsItem } from '../types/news';

export function selectTopNews(news: NewsItem[], maxCount: number): NewsItem[] {
  if (!news || news.length === 0) return [];
  return news.slice(0, maxCount);
}

export function generateNewsFocusAdvice(news: NewsItem[]): string {
  if (!news || news.length === 0) {
    return '今天可以快速关注 AI 行业的主要产品和模型进展。';
  }

  const text = news
    .map((n) => `${n.title ?? ''} ${n.summary ?? ''}`)
    .join(' ');
  const lower = text.toLowerCase();

  if (lower.includes('openai') || lower.includes('gpt') || lower.includes('chatgpt')) {
    return '今天可以多关注 OpenAI 的产品和模型动态，看看有哪些新发布值得留意。';
  }
  if (lower.includes('google') || lower.includes('gemini')) {
    return '今天可以关注大厂 AI 最新进展，特别是 Google 这边的动向。';
  }
  if (lower.includes('anthropic') || lower.includes('claude')) {
    return '今天可以留意 Claude 相关动态，看看 Anthropic 这边有什么新发布。';
  }
  if (lower.includes('agent') || lower.includes('智能体')) {
    return '最近智能体相关讨论较多，可以关注一下这方面的趋势和落地案例。';
  }

  return '今天可以快速关注 AI 行业的主要产品和模型进展。';
}
