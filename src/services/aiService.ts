import type { NewsItem } from '../types/news';
import { translateEnTerms } from '../config/enTerms';
import { getProvider, type AiProviderId } from '../config/aiProviders';

type AiConfig = {
  provider: AiProviderId;
  apiKey: string;
  baseUrl?: string;
  model?: string;
};

export async function translateNewsTitles(
  news: NewsItem[],
  config: AiConfig,
): Promise<NewsItem[]> {
  if (config.provider === 'none' || !config.apiKey) return news;

  const titlesToTranslate = news
    .filter((n) => /[a-zA-Z]{10,}/.test(n.title))
    .map((n) => n.title);

  if (titlesToTranslate.length === 0) return news;

  const prompt = `Translate these tech news titles to Chinese. Return only the translations, one per line, in the same order:\n${titlesToTranslate.join('\n')}`;

  const result = await callAI(prompt, config);
  if (!result || result.includes('[AI错误')) return news;

  const lines = result.split('\n').filter(Boolean);
  let idx = 0;
  return news.map((n) => {
    if (/[a-zA-Z]{10,}/.test(n.title) && idx < lines.length) {
      const translated = lines[idx++].trim();
      return { ...n, title: translated.length > 2 ? translated : n.title };
    }
    return n;
  });
}

export async function polishScript(script: string, config: AiConfig): Promise<string> {
  if (config.provider === 'none' || !config.apiKey || !script) return script;

  const prompt = `请将以下播报文稿润色得更自然、更像电台主播的语气。不要添加原文没有的事实。保持分段格式。直接返回润色后的文稿：\n\n${script}`;

  const result = await callAI(prompt, config);
  return result && !result.includes('[AI错误') ? result : script;
}

async function callAI(prompt: string, config: AiConfig): Promise<string> {
  const provider = getProvider(config.provider);
  if (!provider || provider.id === 'none') return '';

  const baseUrl = config.baseUrl || provider.baseUrl;
  const model = config.model || provider.defaultModel;

  try {
    const resp = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1024,
        temperature: 0.7,
      }),
      signal: AbortSignal.timeout(20000),
    });

    if (!resp.ok) {
      const err = await resp.text().catch(() => '');
      return `[AI错误: HTTP ${resp.status}${err ? ' ' + err.slice(0, 100) : ''}]`;
    }

    const data = await resp.json();
    return data.choices?.[0]?.message?.content?.trim() || '[AI错误: 空响应]';
  } catch (e) {
    return `[AI错误: ${e instanceof Error ? e.message : '网络错误'}]`;
  }
}
