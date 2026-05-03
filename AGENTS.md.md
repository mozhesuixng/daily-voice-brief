# 每日声报 Android 自用 APK

> Codex 开发用 README。请严格按本文档执行，不要擅自扩展架构。

## 0. 项目定位

本项目是一个 **Android 自用 APK**，不是商业上架 App。

核心体验：

```text
打开 App -> 生成今日声报 -> 点击播放 -> 听完天气、AI 热点和今日建议
```

初版架构：

```text
Android 自用 APK | 本地优先 | 规则生成 | 系统 TTS | 可选 AI 增强
```

## 1. 硬性规则

Codex 必须遵守：

1. 每次只完成一个阶段，不允许一次性重构完整项目。
2. 必须先使用 mock 数据跑通 UI，再接真实 API。
3. 不得擅自引入 Supabase、Firebase、登录、支付、云函数、会员系统。
4. 不得默认使用 OpenAI 或 OpenAI TTS。
5. 初版 TTS 使用 `expo-speech` / Android 系统 TextToSpeech。
6. 天气使用 Open-Meteo。
7. 新闻使用 RSS 源。
8. 数据保存在本地 AsyncStorage。
9. 每个 service 必须独立封装，页面不得直接写复杂业务逻辑。
10. 不允许把 API Key 写死到代码中，不允许提交 `.env`。
11. 修改前先说明要改哪些文件；修改后说明完成内容和测试方式。
12. 修 bug 时只修当前问题，不借机大重构。
13. 新增依赖必须说明用途和必要性。
14. 每阶段完成后项目必须保持可运行。

## 2. 技术栈

```text
React Native + Expo
TypeScript
Expo Router
AsyncStorage
Open-Meteo
RSS
expo-speech / Android TextToSpeech
本地 mp3 背景音乐
EAS Build Android APK
```

默认不使用：

```text
Supabase
Firebase
OpenAI TTS
Google Play Console
登录注册
支付会员
云数据库
云函数
```

## 3. 推荐目录结构

```text
daily-voice-brief/
  app/
    _layout.tsx
    index.tsx
    history.tsx
    settings.tsx

  src/
    components/
      WeatherCard.tsx
      NewsCard.tsx
      AdviceCard.tsx
      PlayerControls.tsx
      VoiceModeSelector.tsx
      MusicSelector.tsx
      ScriptPreview.tsx

    services/
      briefService.ts
      weatherService.ts
      rssService.ts
      scriptService.ts
      speechService.ts
      musicService.ts
      storageService.ts

    config/
      cities.ts
      rssSources.ts
      voiceModes.ts
      musicOptions.ts
      appConfig.ts

    utils/
      weatherRules.ts
      newsRules.ts
      date.ts
      textFormat.ts
      cacheKey.ts

    types/
      brief.ts
      weather.ts
      news.ts
      settings.ts

  assets/
    music/
      morning_lofi.mp3
      commute_beat.mp3
      night_calm.mp3

  PROJECT_RULES.md
  README.md
  app.json
  eas.json
  package.json
```

## 4. 核心数据类型

```ts
export type DailyBrief = {
  id: string;
  date: string;
  cityId: string;
  cityName: string;
  weather: WeatherSummary;
  news: NewsItem[];
  advice: string;
  script: string;
  voiceModeId: string;
  musicId: string;
  createdAt: string;
};

export type UserSettings = {
  cityId: string;
  voiceModeId: string;
  musicId: string;
  useAiPolish: boolean;
  maxNewsCount: number;
};
```

## 5. 核心流程

### 5.1 App 启动

```text
读取 settings
  ↓
读取 today brief cache
  ↓
有缓存：展示今日声报
无缓存：调用 briefService.generateTodayBrief()
```

### 5.2 生成今日声报

```text
briefService.generateTodayBrief()
  ↓
weatherService.getTodayWeather()
  ↓
rssService.getLatestNews()
  ↓
weatherRules.generateWeatherAdvice()
  ↓
newsRules.selectTopNews()
  ↓
scriptService.generateScript()
  ↓
storageService.saveBrief()
  ↓
返回 DailyBrief
```

### 5.3 播放

```text
用户点击播放
  ↓
musicService.playBackgroundMusic()
  ↓
speechService.speak(script)
  ↓
播放结束
  ↓
musicService.stopOrFadeOut()
```

## 6. 业务规则

### 缓存

- 同一天只自动生成一次声报。
- 重复打开优先读取本地缓存。
- 点击“重新生成”才刷新今日声报。
- 历史最多保存最近 7 天。

### 新闻

- 默认只展示 3 条 AI 行业新闻。
- 优先选择最近 24 小时内容。
- RSS 不足 3 条时展示已有数量。
- RSS 失败不阻塞天气播报。
- 新闻必须保留来源和链接。

### 天气建议

- 降雨概率 > 50%：提示带伞。
- 最高温 > 30℃：提示防晒补水。
- 最低温 < 10℃：提示加外套。
- 风速较大：提示注意防风。

### AI 增强

- 默认关闭。
- 只允许用于润色已有播报稿。
- 不允许让 AI 搜新闻。
- 不允许把新闻全文发给 AI。
- 不允许默认使用 OpenAI TTS。

## 7. 播报模式

```ts
export const VOICE_MODES = [
  { id: 'warm_morning', name: '温柔晨间', rate: 0.9, pitch: 1.05, musicId: 'morning_lofi' },
  { id: 'professional', name: '专业简报', rate: 1.0, pitch: 1.0, musicId: 'none' },
  { id: 'minimal', name: '极简助手', rate: 1.1, pitch: 1.0, musicId: 'none' },
  { id: 'night_radio', name: '深夜电台', rate: 0.85, pitch: 0.95, musicId: 'night_calm' },
  { id: 'commute', name: '元气通勤', rate: 1.05, pitch: 1.08, musicId: 'commute_beat' },
];
```

## 8. 分阶段开发任务

### 阶段 1：初始化项目

目标：创建 Expo + TypeScript + Expo Router 项目和基础目录。

验收：项目能启动，首页、历史页、设置页能访问。

### 阶段 2：Mock UI

目标：使用 mock 数据完成首页、历史页、设置页。

验收：首页显示天气、3 条新闻、今日建议、播放按钮、背景音乐开关。

### 阶段 3：规则播报稿

目标：实现 `scriptService.ts`、`weatherRules.ts`、`newsRules.ts`。

验收：能根据 mock 天气和新闻生成完整中文播报稿。

### 阶段 4：系统 TTS

目标：实现 `speechService.ts`。

验收：点击播放能朗读播报稿，可停止。

### 阶段 5：背景音乐

目标：实现 `musicService.ts`。

验收：播放时可开启/关闭背景音乐，音量低于人声。

### 阶段 6：天气接入

目标：实现 Open-Meteo 天气接口。

验收：设置城市后能更新天气摘要。

### 阶段 7：RSS 接入

目标：实现 RSS 新闻读取。

验收：首页显示最近 AI 新闻，失败时有兜底提示。

### 阶段 8：缓存和历史

目标：实现本地缓存和历史页。

验收：同日复用缓存，历史最多 7 条。

### 阶段 9：APK 打包

目标：配置 EAS Build 生成 Android APK。

验收：可以安装到 Android 手机。

## 9. Codex Prompt 模板

### 初始化项目

```text
请只完成阶段 1：初始化项目。
技术栈固定为 React Native + Expo + TypeScript + Expo Router。
创建 app/index.tsx、app/history.tsx、app/settings.tsx、src/components、src/services、src/config、src/utils、src/types。
不要接真实 API，不要添加登录、数据库、支付、云服务。
完成后说明创建了哪些文件，并保证项目可以运行。
```

### Mock UI

```text
请只完成阶段 2：Mock UI。
使用 mock 数据实现首页、历史页、设置页。
首页必须包含天气卡片、AI 热点卡片、今日建议卡片、播放按钮、背景音乐开关、文字稿入口。
不要接入真实 API，不要引入收费服务。
UI 风格要求：轻量、温暖、私人电台感。
```

### 播报稿和 TTS

```text
请只完成阶段 3 和阶段 4。
实现 scriptService.ts：根据天气、新闻、建议生成中文播报稿。
实现 speechService.ts：使用 expo-speech 或 Android 系统 TTS 朗读播报稿。
支持播放、停止、播放状态显示。
不要使用 OpenAI TTS。
```

### 天气和 RSS

```text
请只完成天气和 RSS 接入。
weatherService.ts 使用 Open-Meteo，根据 config/cities.ts 的经纬度获取今日天气。
rssService.ts 根据 config/rssSources.ts 获取 AI 行业 RSS 新闻，返回标题、来源、链接、发布时间和描述。
如果请求失败，必须返回可展示的错误状态，不允许白屏。
```

### 缓存和 APK

```text
请只完成本地缓存、历史记录和 Android APK 构建配置。
storageService.ts 使用 AsyncStorage 保存 settings、today brief、history。
同一天优先读取缓存，历史最多保留 7 天。
配置 eas.json，使 preview profile 可以生成 Android APK。
```

## 10. 测试验收清单

- [ ] App 能在 Expo Go 中启动。
- [ ] 首页、历史页、设置页可访问。
- [ ] 首页显示天气、新闻、建议。
- [ ] 点击播放能听到系统 TTS。
- [ ] 背景音乐可以开启/关闭。
- [ ] 同一天重复打开读取缓存。
- [ ] 重新生成可以刷新当天内容。
- [ ] RSS 失败时不白屏。
- [ ] 天气失败时有提示。
- [ ] 历史最多保存 7 天。
- [ ] EAS Build 能生成 Android APK。

## 11. 当前默认设置

```ts
export const DEFAULT_SETTINGS = {
  cityId: 'tokyo',
  voiceModeId: 'warm_morning',
  musicId: 'morning_lofi',
  useAiPolish: false,
  maxNewsCount: 3,
};
```

## 12. 重要提醒

这是自用工具，优先完成闭环，不要追求一开始功能完美。

第一版目标只有一个：

```text
天气 + RSS 新闻 -> 规则生成声报 -> 系统 TTS 播报 -> 本地缓存 -> APK 自用安装
```
