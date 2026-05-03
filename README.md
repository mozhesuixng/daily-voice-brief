# Daily Voice Brief / 每日声报

Daily Voice Brief / 每日声报是一个 Android 自用 APK 项目，目标是让用户每天打开 App 后，可以快速看到今日天气、AI 行业热点和今日建议，并通过 Android 系统 TTS 播报内容，同时支持本地背景音乐。

## 项目定位

- Android 自用 APK
- 本地优先
- 规则生成播报稿
- 系统 TTS 播报
- 背景音乐使用本地 mp3

这是一个自用工具项目，不面向应用商店上架，也不以商业化功能为目标。

## 初版功能范围

- 展示今日天气摘要
- 展示 AI 行业 RSS 热点
- 生成今日建议
- 使用规则模板生成播报稿
- 通过 Expo Speech / Android 系统 TTS 进行语音播报
- 支持本地背景音乐播放
- 使用 AsyncStorage 进行本地缓存

## 明确不做的功能

- 不上架应用商店
- 不做登录注册
- 不做支付会员
- 不做云数据库
- 不做 Supabase
- 不做 Firebase
- 不做 OpenAI TTS
- 不做新闻详情页
- 不做社交功能

## 技术栈

- React Native + Expo
- TypeScript
- Expo Router
- AsyncStorage
- Open-Meteo
- RSS
- Expo Speech / Android 系统 TTS
- 本地 mp3 背景音乐

## 开发约束

- 默认不使用 OpenAI
- 如后续引入 AI，只允许作为“文案润色”的可选功能
- 不接入 Supabase、Firebase、云数据库、登录系统、支付系统
- 不把 API Key 写死进代码
- 每次只推进一个阶段，避免跨阶段提前开发

## 正常开发流程

### 阶段 0：仓库基础结构

- 检查并整理基础目录
- 补全 README、`.gitignore` 与项目文档位置

### 阶段 1：初始化 Expo 项目

- 初始化 React Native + Expo + TypeScript + Expo Router 项目骨架

### 阶段 2：Mock 首页 UI

- 使用 mock 数据搭建首页

### 阶段 3：设置页与历史页

- 完成设置页与历史页的基础交互

### 阶段 4：规则播报稿

- 根据天气、新闻和建议生成中文播报稿

### 阶段 5：系统 TTS

- 接入 Expo Speech / Android 系统 TTS

### 阶段 6：背景音乐

- 接入本地背景音乐播放与控制

### 阶段 7：Open-Meteo 天气

- 接入天气接口并展示天气摘要

### 阶段 8：RSS 新闻

- 接入 AI 行业 RSS 新闻源

### 阶段 9：本地缓存

- 使用 AsyncStorage 保存设置、今日播报和历史记录

### 阶段 10：Android APK 打包

- 配置并生成 Android 自用 APK

## 目录说明

```text
app/
src/components/
src/services/
src/config/
src/utils/
src/types/
assets/music/
docs/
```

## 开发提醒

- 开始任何开发前，请先阅读 [AGENTS.md](./AGENTS.md)
- 阶段 0 不初始化完整 Expo 项目
- 阶段 0 不接入真实 API
- 阶段 0 不添加业务逻辑与额外依赖
