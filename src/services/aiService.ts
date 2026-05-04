import type { NewsItem } from '../types/news';
import type { WeatherSummary } from '../types/weather';
import { getProvider, type AiProviderId } from '../config/aiProviders';

type AiConfig = {
  provider: AiProviderId; apiKey: string; baseUrl?: string; model?: string;
};

export type AiStatus = {
  enabled: boolean; configured: boolean; reason: string; providerName: string;
};

export function diagnoseAI(settings: {
  aiProvider?: string; aiApiKey?: string; aiBaseUrl?: string;
  aiModel?: string; useAiPolish?: boolean;
}): AiStatus {
  if (!settings.useAiPolish) {
    return { enabled: false, configured: false, reason: 'AI 润色未开启，请在设置中打开', providerName: '' };
  }
  if (!settings.aiProvider || settings.aiProvider === 'none') {
    return { enabled: false, configured: false, reason: '未选择 AI Provider', providerName: '' };
  }
  if (!settings.aiApiKey) {
    return { enabled: false, configured: false, reason: '未填写 API Key', providerName: settings.aiProvider };
  }
  const provider = getProvider(settings.aiProvider);
  const baseUrl = settings.aiBaseUrl || provider?.baseUrl || '';
  const model = settings.aiModel || provider?.defaultModel || '';
  if (!baseUrl) return { enabled: false, configured: false, reason: '未配置 API 地址', providerName: provider?.name ?? settings.aiProvider };
  if (!model) return { enabled: false, configured: false, reason: '未配置模型名', providerName: provider?.name ?? settings.aiProvider };
  return { enabled: true, configured: true, reason: `${provider?.name ?? ''} / ${model}`, providerName: provider?.name ?? settings.aiProvider };
}

// 翻译标题和摘要中的英文
export async function translateNews(news: NewsItem[], config: AiConfig): Promise<NewsItem[]> {
  if (config.provider === 'none' || !config.apiKey) return news;
  const toTranslate: { index: number; type: 'title' | 'summary'; text: string }[] = [];
  news.forEach((n, i) => {
    if (/[a-zA-Z]{4,}/.test(n.title)) toTranslate.push({ index: i, type: 'title', text: n.title });
    if (/[a-zA-Z]{4,}/.test(n.summary)) toTranslate.push({ index: i, type: 'summary', text: n.summary });
  });
  if (toTranslate.length === 0) return news;
  const lines = toTranslate.map((t) => `[${t.type}] ${t.text}`).join('\n');
  const result = await callAI(`Translate these tech news titles and summaries to Chinese. Keep the [title] or [summary] prefix on each line, return one translation per line:\n${lines}`, config, 2048);
  if (!result || result.includes('[AI错误')) return news;
  const translated = result.split('\n').filter(Boolean);
  const updated = [...news];
  for (let i = 0; i < toTranslate.length && i < translated.length; i++) {
    const clean = translated[i].replace(/^\[(title|summary)\]\s*/i, '').trim();
    if (clean.length > 2) updated[toTranslate[i].index] = { ...updated[toTranslate[i].index], [toTranslate[i].type]: clean };
  }
  return updated;
}

// 一次性生成完整播报稿（替代逐频道 AI 调用）
export async function generateFullScript(
  channels: { name: string; content: string }[],
  config: AiConfig,
): Promise<string[]> {
  if (config.provider === 'none' || !config.apiKey || channels.length === 0) return channels.map((c) => c.content);

  const channelBlocks = channels.map((c) => `【${c.name}】\n${c.content}`).join('\n\n---\n\n');

  const prompt = `你是电台主播。下面是一份每日声报的原始稿件，按频道分段。请把它改写成一份完整的电台播报稿。

规则：
1. 整体要有开场问候和结束语，语气温暖亲切
2. 天气部分要包含出行建议
3. 新闻部分保留关键事实，不要编造
4. 口语化，像跟朋友聊天，不要播新闻腔
5. 全文控制在300-500字，不要太长
6. 每个频道用【频道名】标记，保持原有顺序

原始稿件：
${channelBlocks}

请直接返回改写后的完整播报稿（用【频道名】标记分段）：`;

  const result = await callAI(prompt, config, 4096);
  if (!result || result.includes('[AI错误')) return channels.map((c) => c.content);

  // 按【频道名】拆分
  const segments: string[] = [];
  const parts = result.split(/【(.+?)】/);
  for (let i = 1; i < parts.length; i += 2) {
    segments.push(parts[i + 1]?.trim() || '');
  }

  // 如果拆分失败，返回AI原文（不分段）
  if (segments.length === 0) return [result.trim()];
  return segments;
}

async function callAI(prompt: string, config: AiConfig, tokens = 2048): Promise<string> {
  const provider = getProvider(config.provider);
  if (!provider || provider.id === 'none') return '';
  const baseUrl = config.baseUrl || provider.baseUrl;
  const model = config.model || provider.defaultModel;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);

  try {
    const resp = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${config.apiKey}` },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], max_tokens: tokens, temperature: 0.7 }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!resp.ok) { console.warn('[AI] HTTP', resp.status); return `[AI错误: HTTP ${resp.status}]`; }
    const data = await resp.json();
    return data.choices?.[0]?.message?.content?.trim() || '[AI错误: 空响应]';
  } catch (e) {
    clearTimeout(timer);
    console.warn('[AI] 请求失败:', e instanceof Error ? e.message : e);
    return `[AI错误: ${e instanceof Error ? e.message : '网络错误'}]`;
  }
}
