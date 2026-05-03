import type { NewsItem } from '../types/news';
import type { UserSettings } from '../types/settings';
import type { WeatherSummary } from '../types/weather';

export const mockWeather: WeatherSummary = {
  cityName: '东京',
  weatherText: '晴转多云',
  temperatureMin: 18,
  temperatureMax: 24,
  rainProbability: 20,
  summary: '早晚温差轻微，体感舒适，适合轻装出行。',
  advice: '降雨概率不高，今天不用特地带伞。',
};

export const mockNewsItems: NewsItem[] = [
  {
    id: '1',
    title: '端侧 AI 能力继续加速落地',
    source: '量子位',
    summary: '多家厂商把模型能力继续压缩到移动端，应用体验更强调响应速度与离线可用性。',
    url: 'https://example.com/ai-on-device',
    publishedAt: '2026-05-03T08:00:00Z',
  },
  {
    id: '2',
    title: 'AI Agent 工具链开始走向轻量协作',
    source: '机器之心',
    summary: '团队更关注任务拆分、流程透明和低门槛集成，而不是单点炫技能力。',
    url: 'https://example.com/ai-agent-toolchain',
    publishedAt: '2026-05-03T07:30:00Z',
  },
  {
    id: '3',
    title: '企业部署 AI 时更重视成本与稳定性',
    source: 'InfoQ',
    summary: '今年的行业讨论明显更偏向长期运营，关注可维护性、准确率和基础设施成本。',
    url: 'https://example.com/enterprise-ai-cost',
    publishedAt: '2026-05-03T07:00:00Z',
  },
];

export const mockSettings: UserSettings = {
  cityId: 'tokyo',
  cityName: '东京',
  voiceModeId: 'warm_morning',
  musicId: 'morning_lofi',
  useAiPolish: false,
  maxNewsCount: 3,
};
