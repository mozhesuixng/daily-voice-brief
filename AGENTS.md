# Daily Voice Brief / 每日声报 — AI 编程助手接手指南

> 请在任何开发任务开始前阅读本文档。
> 本项目坚持：轻量、自用、本地优先、分阶段开发、每阶段可运行。

---

## 0. 项目现状

项目已完整运行，包含以下功能闭环：

```
天气(Open-Meteo) + RSS新闻 → 5频道规则生成 → AI 一稿改写(可选)
→ 系统TTS分段朗读 + 背景音乐 → 本地缓存 + 历史记录 → APK 自用安装
```

- **当前版本**：V1.5 基础 + V2.0 AI 可选增强
- **平台**：Android 自用 APK
- **当前分支**：main（12 commits ahead of origin）
- **构建命令**：`npx eas-cli@latest build -p android --profile preview`

## 1. 硬性规则（必须遵守）

1. 每次只做一个改动，不要一次性重构整个项目。
2. 不擅自引入 Supabase、Firebase、登录、支付、云数据库、云函数。
3. 不默认使用 OpenAI / OpenAI TTS。
4. API Key 由用户输入，不写死代码，不提交 `.env`。
5. 不删除已有文件，除非用户明确要求。
6. 不修改 AGENTS.md，除非用户明确要求。
7. 修改前说明要改哪些文件，修改后说明完成内容。
8. 修 bug 只修当前问题，不借机大重构。
9. 新增依赖必须说明用途和必要性。
10. 每阶段完成后`npx tsc --noEmit`必须通过。
11. 完成后先输出报告，不要自动提交。
12. 用户确认后再 git commit。

## 2. 技术栈与依赖

### 运行时依赖（13 个）

| 依赖 | 版本 | 用途 | 能否删除 |
|---|---|---|---|
| `expo` | ~54.0.33 | 框架 | ❌ |
| `expo-router` | ~6.0.0 | 路由/TabBar | ❌ |
| `expo-speech` | ~14.0.8 | 系统 TTS 朗读 | ❌ |
| `expo-audio` | ~1.1.1 | 背景音乐播放 | ❌ |
| `expo-file-system` | ~19.0.22 | 旧版文件 API（legacy） | ❌ |
| `expo-document-picker` | ~14.0.8 | 音乐文件导入 | ❌ |
| `expo-status-bar` | ~3.0.8 | 状态栏 | ❌ |
| `@react-native-async-storage/async-storage` | 2.2.0 | 本地数据存储 | ❌ |
| `fast-xml-parser` | ^5.7.2 | RSS XML 解析 | ❌ |
| `react` / `react-dom` | 19.1.0 | 框架 | ❌ |
| `react-native` | 0.81.5 | 框架 | ❌ |
| `react-native-web` | ^0.21.0 | Expo Web 支持 | ❌ |

### 开发依赖

| 依赖 | 版本 | 用途 |
|---|---|---|
| `typescript` | ~5.9.2 | 类型检查 |
| `@types/react` | ~19.1.10 | React 类型 |

### 已移除的依赖（历史记录）

- `expo-location` — GPS 定位（已移除，改用固定城市）
- `react-native-sherpa-onnx-offline-tts` — 本地离线 TTS 实验（已放弃）
- `expo-dev-client` — development build（已放弃）
- `jszip` — ZIP 解压（已放弃）

## 3. 项目架构

### 数据流

```
App 启动
  ↓
读取 UserSettings（AsyncStorage）
  ↓
检查今日缓存（同日优先）
  ├── 有缓存 → 直接展示
  └── 无缓存 → 并行获取天气 + RSS
              ↓
          5 频道内容生成（规则版）
              ↓
          有 AI Key → 一稿 AI 改写
              ↓
          保存缓存 + 历史
              ↓
          展示 + 可播放
```

### 播放流程

```
点击播放按钮
  ↓
背景音乐开始（如开启）
  ↓
speechService.speakSegments() — 5 段式朗读
  → 开场 → 天气出行 → AI科技 → 健康/生活/财经 → 结束语
  ↓
背景音乐停止
```

### 文件职责速查

| 文件 | 职责 | 关键函数 |
|---|---|---|
| `app/index.tsx` | 首页 | `fetchAndGenerate()`, `handlePrimaryAction()` |
| `app/settings.tsx` | 设置 | 城市/频道/AI/音乐/数据管理 |
| `app/history.tsx` | 历史 | `getBriefHistory()`, TTS 重播 |
| `app/music.tsx` | 音乐库 | 试听/导入/删除 |
| `app/_layout.tsx` | TabBar | 4 个 Tab 路由 |
| `src/services/speechService.ts` | TTS | `speakSegments()`, `speakText()`, 自动选语音 |
| `src/services/aiService.ts` | AI | `generateFullScript()`, `translateNews()`, `diagnoseAI()` |
| `src/services/channelService.ts` | 频道 | `generateChannelsContent()` — 5 频道内容 |
| `src/services/rssService.ts` | RSS | `getLatestAiNews()`, `getChannelNews()` |
| `src/services/scriptService.ts` | 播报稿 | `generateDailyScript()`, `generateDailyScriptSegments()` |
| `src/services/storageService.ts` | 存储 | 缓存/历史/设置/新闻缓存/音乐列表 |
| `src/services/weatherService.ts` | 天气 | `getTodayWeather()` — Open-Meteo |
| `src/theme/theme.ts` | 主题 | colors, spacing, radius, shadows, typography |

### 当前配置常量

```ts
// 语音（自动选择最佳中文女声）
rate: 1.0, pitch: 1.08, volume: 0.95, pauseMs: 460

// 天气（4 个固定城市）
默认：马鞍山（31.6707, 118.5061）

// AI
默认：DeepSeek（https://api.deepseek.com, deepseek-v4-flash）
可选：自定义 OpenAI 兼容 API
默认关闭

// 频道（5 个，默认全开）
weather / ai_tech / health / local_life / finance

// 缓存
今日声报：当天有效
历史记录：最近 7 天
新闻缓存：3 天有效
```

## 4. 已知问题与约束

1. **RSS 源不稳定** — 中文 RSS 普遍不可靠，失败时走规则版兜底或新闻缓存
2. **TTS 天花板** — 系统 TTS 音质取决于手机安装的语音引擎（推荐装 Google TTS）
3. **AI 速度** — DeepSeek v4 有 reasoning tokens，单次调用 10-30 秒
4. **AI 依赖用户 Key** — 没有 Key 时 App 完全正常使用（规则版）
5. **EAS 免费额度** — 每月 30 次构建（preview APK 每次消耗 1 次）
6. **不接云端** — 所有数据仅存本机，无云同步
7. **仅 Android** — iOS 配置文件在但未测试
8. **MODIFY_AUDIO_SETTINGS 权限** — expo-audio 插件自动添加，无害，不弹窗

## 5. 后续优化方向

按优先级排列：

| 优先级 | 方向 | 说明 |
|---|---|---|
| 🔴 高 | RSS 源稳定性 | 找更多可靠的中文 RSS 源，替换失效的 |
| 🔴 高 | AI prompt 调优 | 改进播报稿生成质量，减少 reasoning token 消耗 |
| 🟡 中 | 缓存过期可视化 | 用户可以看到缓存状态和剩余有效时间 |
| 🟡 中 | 音量独立控制 | 背景音乐音量和 TTS 音量分开调节 |
| 🟢 低 | iOS 适配 | 如需 iOS 版需测试 expo-speech/audio 兼容性 |

## 6. 开发规范

### 提交格式

```
feat(模块): 简短描述
```

### 分支策略

- `main` — 主分支，保持可运行
- `feature/xxx` — 实验分支，完成后合并回 main

### 常用命令

```bash
npm install              # 安装依赖
npx tsc --noEmit        # 类型检查
npx expo start          # 开发运行
npx expo config --json  # 查看配置
npx eas-cli@latest build -p android --profile preview  # 构建 APK
```

### 构建前检查清单

- [ ] `npx tsc --noEmit` 通过
- [ ] `git status` 干净
- [ ] 已 commit 所有改动
- [ ] 没有硬编码 API Key
- [ ] 没有引入新禁止依赖
