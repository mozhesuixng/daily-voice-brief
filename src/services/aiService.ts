import type { NewsItem } from '../types/news';
import { getProvider, type AiProviderId } from '../config/aiProviders';

type AiConfig = {
  provider: AiProviderId;
  apiKey: string;
  baseUrl?: string;
  model?: string;
};

export type AiStatus = {
  enabled: boolean;
  configured: boolean;
  reason: string;
  providerName: string;
};

export function diagnoseAI(settings: {
  aiProvider?: string;
  aiApiKey?: string;
  aiBaseUrl?: string;
  aiModel?: string;
  useAiPolish?: boolean;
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

  if (!baseUrl) {
    return { enabled: false, configured: false, reason: '未配置 API 地址（Base URL）', providerName: provider?.name ?? settings.aiProvider };
  }
  if (!model) {
    return { enabled: false, configured: false, reason: '未配置模型名', providerName: provider?.name ?? settings.aiProvider };
  }

  return {
    enabled: true,
    configured: true,
    reason: `${provider?.name ?? ''} / ${model}`,
    providerName: provider?.name ?? settings.aiProvider,
  };
}

export async function translateNews(
  news: NewsItem[],
  config: AiConfig,
): Promise<NewsItem[]> {
  if (config.provider === 'none' || !config.apiKey) return news;

  // 收集需要翻译的标题和摘要
  const toTranslate: { index: number; type: 'title' | 'summary'; text: string }[] = [];
  news.forEach((n, i) => {
    if (/[a-zA-Z]{10,}/.test(n.title)) toTranslate.push({ index: i, type: 'title', text: n.title });
    if (/[a-zA-Z]{10,}/.test(n.summary)) toTranslate.push({ index: i, type: 'summary', text: n.summary });
  });

  if (toTranslate.length === 0) return news;

  const lines = toTranslate.map((t) => `[${t.type}] ${t.text}`).join('\n');
  const prompt = `Translate these tech news titles and summaries to Chinese. Keep the [title] or [summary] prefix on each line, return one translation per line:\n${lines}`;

  const result = await callAI(prompt, config);
  if (!result || result.includes('[AI错误')) return news;

  const translated = result.split('\n').filter(Boolean);
  const updated = [...news];
  for (let i = 0; i < toTranslate.length && i < translated.length; i++) {
    const t = toTranslate[i];
    const clean = translated[i].replace(/^\[(title|summary)\]\s*/i, '').trim();
    if (clean.length > 2) {
      updated[t.index] = { ...updated[t.index], [t.type]: clean };
    }
  }

  return updated;
}

export async function polishScript(script: string, config: AiConfig): Promise<string> {
  if (config.provider === 'none' || !config.apiKey || !script) return script;

  const prompt = `请将以下播报文稿润色得更自然、更像电台主播的语气。不要添加原文没有的事实。保持分段格式。直接返回润色后的文稿：\n\n${script}`;

  const result = await callAI(prompt, config);
  return result && !result.includes('[AI错误') ? result : script;
}

async function callAI(prompt: string, config: AiConfig, tokens = 1024): Promise<string> {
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
        max_tokens: tokens,
        temperature: 0.7,
      }),
      signal: AbortSignal.timeout(30000),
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
