# Daily Voice Brief / 每日声报

Android 自用 APK，每天早上打开 App 自动生成一份适合朗读的私人声报。天气 + RSS 新闻 + 规则/ AI 生成播报稿 + 系统 TTS 语音播报 + 背景音乐。

## 核心功能

| 模块 | 说明 |
|---|---|
| 天气 | Open-Meteo 实时天气，支持 4 个城市（马鞍山/南京/上海/杭州）手动切换 |
| 频道 | 5 个内容频道：天气出行 / AI科技 / 健康运动 / 本地生活 / 财经消费，独立开关 |
| 新闻 | 10 个 RSS 源按频道抓取，英文术语规则翻译，AI 可选翻译，失败三级兜底 |
| 播报 | 规则生成 + AI 一稿改写（可选），5 段式分段朗读，段间自然停顿 |
| 语音 | 自动选择最佳中文语音（Enhanced 优先，女声偏好），语速/音调已优化 |
| 音乐 | 内置 Lo-fi 背景音乐，支持从手机导入本地 mp3，试听预览，音量控制 |
| 缓存 | 同日缓存优先，历史 7 天，新闻 3 天缓存，启动自动清理 |
| AI | DeepSeek 内置 / 自定义 OpenAI 兼容 Provider，翻译 + 总结 + 润色，默认关闭 |
| 数据 | 全部本地 AsyncStorage，不接云端，设置页数据管理可一键清除 |

## 技术栈

```
React Native 0.81 + Expo SDK 54 + TypeScript + Expo Router
expo-speech / expo-audio / expo-file-system / expo-document-picker
@react-native-async-storage/async-storage / fast-xml-parser
Open-Meteo / RSS / DeepSeek API (可选)
EAS Build → Android APK
```

## 目录结构

```
app/                    # 页面（Expo Router）
  _layout.tsx           # TabBar 布局（首页/历史/音乐/设置）
  index.tsx             # 首页 — 天气卡片 + 新闻 + 播放 + 重新生成
  history.tsx           # 历史 — 最近 7 天声报，可查看文字稿和重新播放
  music.tsx             # 音乐库 — 试听、导入、删除
  settings.tsx          # 设置 — 城市/频道/音乐/AI/数据管理

src/
  components/           # 9 个 UI 组件
  services/             # 7 个服务模块
    aiService.ts        # AI 翻译/总结/一稿生成
    channelService.ts   # 频道内容生成（规则 + AI）
    rssService.ts       # RSS 抓取/解析/缓存
    scriptService.ts    # 播报稿生成
    speechService.ts    # TTS 语音播放/分段朗读
    storageService.ts   # AsyncStorage 封装
    weatherService.ts   # Open-Meteo 天气
  config/               # 9 个配置文件
  utils/                # 4 个工具模块
  types/                # 4 个类型定义
  hooks/                # 背景音乐 Hook
  theme/                # 统一主题系统

docs/                   # 项目文档
assets/                 # 图标 + 音乐
eas.json                # EAS Build 配置
```

## 构建与安装

```bash
# 安装依赖
npm install

# 开发运行
npx expo start

# 构建自用 APK
npx eas-cli@latest build -p android --profile preview
```

## 关键设计原则

- 本地优先，不依赖云服务
- 没 AI Key 时 App 完全正常使用
- 所有网络失败有兜底，不白屏不崩溃
- 数据只存本机，不接账号/登录/支付
- API Key 由用户输入，不写死代码

## 文档索引

| 文档 | 说明 |
|---|---|
| `AGENTS.md` | AI 编程工具接手指南，规则与约束 |
| `docs/README_FOR_AI.md` | 优化问题清单与路线图 |
| `docs/DEVLOG.md` | 完整开发日志 |
| `docs/local-tts-models.md` | 本地离线 TTS 实验记录 |
