import type { NewsItem } from '../types/news';
import type { WeatherSummary } from '../types/weather';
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
  const prompt = `Translate to Chinese. Keep [title]/[summary] prefix per line:\n${lines}`;

  const result = await callAI(prompt, config, 2048);
  if (!result || result.includes('[AI错误')) return news;

  const translated = result.split('\n').filter(Boolean);
  const updated = [...news];
  for (let i = 0; i < toTranslate.length && i < translated.length; i++) {
    const t = toTranslate[i];
    const clean = translated[i].replace(/^\[(title|summary)\]\s*/i, '').trim();
    if (clean.length > 2) updated[t.index] = { ...updated[t.index], [t.type]: clean };
  }
  return updated;
}

// 生成个性化天气建议
export async function generateWeatherAdviceAI(weather: WeatherSummary, config: AiConfig): Promise<string> {
  if (config.provider === 'none' || !config.apiKey) return '';
  const prompt = `根据以下天气信息，用温暖简洁的中文给出一条出行建议（20字以内）：
城市：${weather.cityName}，天气：${weather.weatherText}，温度：${weather.temperatureMin}-${weather.temperatureMax}度，降雨概率：${weather.rainProbability}%`;
  const result = await callAI(prompt, config, 512);
  return result && !result.includes('[AI错误') ? result.trim() : '';
}

// 生成频道内容 AI 摘要
export async function summarizeChannel(channelName: string, content: string, config: AiConfig): Promise<string> {
  if (config.provider === 'none' || !config.apiKey || !content) return content;
  const prompt = `你是一个电台主播。请将以下「${channelName}」频道的内容改写为一段流畅自然的播报稿，像是早晨电台在跟听众聊天。保留原有关键信息，50-80字，口语化，不要列表格式：\n\n${content}`;
  const result = await callAI(prompt, config, 2048);
  return result && !result.includes('[AI错误') ? result.trim() : content;
}

// 最终播报稿润色
export async function polishScript(script: string, config: AiConfig): Promise<string> {
  if (config.provider === 'none' || !config.apiKey || !script) return script;
  const prompt = `你是电台主播。请把下面这份播报稿整体润色得更自然、更像真人说话。保留所有关键信息和分段结构。不要添加原文没有的事实：\n\n${script}`;
  const result = await callAI(prompt, config, 8192);
  return result && !result.includes('[AI错误') ? result.trim() : script;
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

    if (!resp.ok) {
      const err = await resp.text().catch(() => '');
      console.warn('[AI] HTTP', resp.status, err.slice(0, 200));
      return `[AI错误: HTTP ${resp.status}]`;
    }
    const data = await resp.json();
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) { console.warn('[AI] 空响应, tokens可能不足, usage:', JSON.stringify(data.usage)); return '[AI错误: 空响应，可能需要增加 token 限制]'; }
    return content;
  } catch (e) {
    clearTimeout(timer);
    console.warn('[AI] 请求失败:', e instanceof Error ? e.message : e);
    return `[AI错误: ${e instanceof Error ? e.message : '网络错误'}]`;
  }
}
