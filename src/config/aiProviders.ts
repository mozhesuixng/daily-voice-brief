export type AiProviderId = 'none' | 'deepseek' | 'custom';

export type AiProvider = {
  id: AiProviderId;
  name: string;
  baseUrl: string;
  defaultModel: string;
};

export const AI_PROVIDERS: AiProvider[] = [
  { id: 'none', name: '不使用 AI', baseUrl: '', defaultModel: '' },
  { id: 'deepseek', name: 'DeepSeek（内置）', baseUrl: 'https://api.deepseek.com', defaultModel: 'deepseek-v4-flash' },
  { id: 'custom', name: '自定义', baseUrl: '', defaultModel: '' },
];

export function getProvider(id: string): AiProvider | undefined {
  return AI_PROVIDERS.find((p) => p.id === id);
}
