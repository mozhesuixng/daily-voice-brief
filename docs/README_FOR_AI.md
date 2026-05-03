# Daily Voice Brief / 每日声报 — AI 交接与优化说明

> 本文档给后续 AI 编程工具阅读，例如 Codex、Claude Code、Cursor、Windsurf、Trae 等。  
> 请在任何开发任务开始前先阅读本文件和项目根目录中的 `AGENTS.md`。  
> 本项目坚持：轻量、自用、本地优先、分阶段开发、每阶段可运行、每阶段先检查再提交。

---

## 1. 项目定位

Daily Voice Brief / 每日声报 是一个 Android 自用 APK。

目标是每天打开 App 后，自动生成一份适合朗读的个人声报，包含：

1. 天气与出行提醒
2. 热点资讯
3. 今日建议
4. 系统 TTS 人声播报
5. 低音量背景音乐
6. 本地缓存和历史记录
7. 设置页持久化

它不是商业上架 App，不需要登录、支付、云数据库或应用商店发布。

---

## 2. 当前基础架构

当前项目技术栈：

- React Native
- Expo
- TypeScript
- Expo Router
- Android 自用 APK
- Open-Meteo 天气
- RSS 新闻源
- 规则模板生成播报稿
- Android 系统 TTS / `expo-speech`
- 背景音乐 / `expo-audio`
- 本地缓存 / `@react-native-async-storage/async-storage`
- RSS XML 解析 / `fast-xml-parser`
- EAS Build 生成 APK

当前不使用：

- OpenAI
- DeepSeek
- Qwen
- Kimi
- 任何 AI Provider
- Supabase
- Firebase
- 云数据库
- 登录注册
- 支付会员
- Google Play 上架
- 后台定位
- 推送通知

---

## 3. 已完成阶段

### 阶段 0：仓库基础结构

已完成：

- `AGENTS.md`
- `README.md`
- `.gitignore`
- 基础目录结构
- `docs/`
- `assets/music/`
- `src/components/`
- `src/services/`
- `src/config/`
- `src/utils/`
- `src/types/`

### 阶段 1：Expo 项目骨架

已完成：

- Expo + React Native + TypeScript 初始化
- Expo Router 页面结构
- 首页
- 历史页
- 设置页
- 最小可运行 App

主要文件：

- `app/_layout.tsx`
- `app/index.tsx`
- `app/history.tsx`
- `app/settings.tsx`
- `package.json`
- `app.json`
- `tsconfig.json`

### 阶段 2：首页 Mock UI

已完成：

- 首页播放状态 mock
- 天气卡片
- AI 热点卡片
- 今日建议卡片
- 背景音乐 mock 开关
- 文字稿展示
- 首页组件拆分

主要组件：

- `src/components/WeatherCard.tsx`
- `src/components/NewsCard.tsx`
- `src/components/AdviceCard.tsx`
- `src/components/PlayerControls.tsx`
- `src/components/MusicToggle.tsx`
- `src/components/ScriptPreview.tsx`

### 阶段 3：历史页和设置页 Mock UI

已完成：

- 最近 7 天 mock 历史声报
- 历史记录查看文字稿
- 历史记录 mock 重新播放
- 设置页城市选择 mock
- 设置页播报模式 mock
- 设置页背景音乐 mock
- 设置页 AI 优化开关 mock

主要组件：

- `src/components/HistoryBriefItem.tsx`
- `src/components/SettingOptionGroup.tsx`
- `src/components/SettingToggle.tsx`

### 阶段 4：规则播报稿生成

已完成：

- 天气类型
- 新闻类型
- 用户设置类型
- 每日声报类型
- 天气规则
- 新闻规则
- 规则播报稿服务
- mock 数据统一管理
- 首页文字稿由规则生成

主要文件：

- `src/types/weather.ts`
- `src/types/news.ts`
- `src/types/settings.ts`
- `src/types/brief.ts`
- `src/utils/weatherRules.ts`
- `src/utils/newsRules.ts`
- `src/services/scriptService.ts`
- `src/config/mockData.ts`

### 阶段 5：系统 TTS 播报

已完成：

- 接入 `expo-speech`
- 封装 `speechService.ts`
- 首页播放按钮调用系统 TTS
- 停止播放
- 播放完成状态恢复
- 错误提示

主要文件：

- `src/services/speechService.ts`

### 阶段 6：背景音乐播放

已完成：

- 接入 `expo-audio`
- 使用 hook 管理背景音乐
- 播报时低音量循环背景音乐
- 停止播报时停止背景音乐
- 音乐开关联动
- 背景音乐资源兜底配置

主要文件：

- `src/hooks/useBackgroundMusic.ts`
- `src/config/musicAssets.ts`

注意：

- 不要使用 `expo-av`
- 当前推荐使用 `expo-audio`
- 内置音乐文件为 `assets/music/morning_lofi.mp3`
- 后续音乐库功能需要区分“内置音乐”和“用户导入音乐”

### 阶段 7：Open-Meteo 真实天气接入

已完成：

- 城市配置
- Open-Meteo forecast API 调用
- 天气代码转中文
- 首页加载真实天气
- 天气失败 fallback
- 真实天气进入播报稿

主要文件：

- `src/config/cities.ts`
- `src/services/weatherService.ts`

注意：

- 当前仍未做真实定位
- 默认城市此前可能为 Tokyo，这已经被列入后续优化问题
- 后续要支持手动城市和一次性当前位置

### 阶段 8：RSS 新闻接入

已完成：

- RSS 源配置
- RSS 2.0 / Atom 解析
- 多源并发抓取
- 单源失败不阻塞
- 全部失败 fallback 到 mock 新闻
- 首页新闻来自 RSS 或 fallback
- 播报稿新闻部分使用 RSS / fallback 新闻

主要文件：

- `src/config/rssSources.ts`
- `src/services/rssService.ts`
- `src/utils/newsRules.ts`

依赖：

- `fast-xml-parser`

注意：

- RSS 是事实来源
- AI 不能直接生成新闻事实
- 后续要做国内源优先、源可用性检测、最近一次成功新闻缓存

### 阶段 9：本地缓存与历史记录

已完成：

- 接入 AsyncStorage
- 今日声报缓存
- 最近 7 条历史记录
- 同日缓存复用
- 重新生成今日声报
- 历史页读取真实本地历史
- 历史页播放历史声报

主要文件：

- `src/services/storageService.ts`
- `app/index.tsx`
- `app/history.tsx`
- `src/components/HistoryBriefItem.tsx`

依赖：

- `@react-native-async-storage/async-storage`

### 阶段 10：设置页真实联动与持久化

已完成：

- 设置页从 mock 改为真实本地设置
- 城市选择持久化
- 播报模式持久化
- 背景音乐选择持久化
- AI 优化开关持久化，但不调用 AI
- 首页读取设置
- 重新生成时应用设置
- TTS 使用播报模式参数
- 背景音乐根据设置启用或关闭

主要文件：

- `src/config/voiceModes.ts`
- `src/config/musicOptions.ts`
- `src/services/storageService.ts`
- `app/settings.tsx`
- `app/index.tsx`

### 阶段 11：Android APK 打包配置

已完成：

- 创建 `eas.json`
- `preview` profile 输出 `.apk`
- `production` profile 保留 `.aab`
- `app.json` 添加 Android 包名

主要文件：

- `eas.json`
- `app.json`

构建命令：

```bash
npx eas-cli@latest build -p android --profile preview
```

---

## 4. 严格开发规则

后续 AI 编程工具必须遵守：

1. 每次只做一个阶段。
2. 每次开发前先阅读 `AGENTS.md`。
3. 不要一次性重构整个项目。
4. 不要删除已有文件，除非用户明确要求。
5. 不要修改 `AGENTS.md`，除非用户明确要求。
6. 不要擅自添加 OpenAI、DeepSeek、Qwen、Kimi 或任何 AI Provider。
7. 不要擅自添加 Supabase、Firebase、云数据库、登录、支付、推送。
8. 不要把 API Key 写入代码。
9. 不要引入不存在的音乐文件静态引用。
10. 不要使用 `expo-av`，背景音乐使用 `expo-audio`。
11. 每次完成后先输出报告，不要自动提交。
12. 用户确认后再提交。
13. 每次提交后运行 `git status` 确认工作区干净。
14. 每阶段必须保持 `npx tsc --noEmit` 通过。
15. 每阶段必须保持 `npx expo start` 可启动。
16. 构建 APK 前必须确认 Git 工作区干净。

---

## 5. 已确认优化问题清单

后续优化围绕以下 9 个问题逐一进行。

### 问题 1：播音太机械

优化方向：

- 播报稿更口语化
- 分段朗读
- 段落停顿
- 文本归一化
- 系统语音选择
- 播报模式影响语速、音调和停顿

中长期方向：

- 手机本地开源 TTS 实验
- 优先研究 `sherpa-onnx + Kokoro`
- 备选 `sherpa-onnx + Piper / VITS`

暂不推荐：

- Fish Speech 手机本地运行

Fish Speech 更适合服务端高级语音，不适合直接塞进手机 App。

### 问题 2：天气位置不准

优化方向：

- 不再无提示默认 Tokyo
- 增加更多中国城市
- 设置页支持手动城市
- 设置页支持“使用当前位置”
- 使用 `expo-location`
- 只做一次性前台定位
- 不做后台定位
- 不持续追踪
- 不上传精确地址
- 经纬度请求 Open-Meteo

推荐数据结构：

```ts
weatherLocation: {
  mode: "manual" | "gps";
  cityId?: string;
  cityName: string;
  latitude: number;
  longitude: number;
  timezone: string;
}
```

### 问题 3：UI 太朴素

优化方向：

- 首页视觉层级优化
- 卡片质感增强
- 大号播放器区域
- 电台氛围视觉
- 更清晰状态提示
- 天气、新闻、建议模块风格区分
- 历史页和设置页统一视觉语言

风格方向：

- 清晨电台
- 温暖卡片
- 低饱和背景
- 柔和阴影
- 大号播放按钮
- 播放状态明显

### 问题 4：热点总结和翻译

优化方向：

- RSS 标题清洗
- RSS 摘要清洗
- HTML 去除
- 英文缩写朗读优化
- 新闻关键词识别
- 新闻分类
- 规则版热点总结
- 播报稿新闻部分更自然

AI 后续可选：

- 翻译英文标题
- 压缩摘要
- 合并重复新闻
- 改写成适合 TTS 的中文播报

禁止：

- AI 直接生成新闻事实

### 问题 5：新闻抓取、网络可用性和真实性

优化方向：

- 国内 RSS 源优先
- 海外 RSS 源可选
- 新闻源开关
- 新闻源可用性检测
- 最近一次成功新闻缓存
- 如果没有新闻缓存，再 fallback 到 mock
- 保留来源、时间、链接
- 不让 AI 编造事实

推荐 fallback：

```text
实时 RSS
↓ 失败
最近一次成功新闻缓存
↓ 没有缓存
备用 mock 新闻
```

真实性原则：

```text
事实来自 RSS / 公开源。
AI 只做翻译、总结、润色。
```

### 问题 6：热点频道化与生活化

将热点扩展为 5 个频道：

1. AI / 科技热点
2. 本地生活与城市资讯
3. 天气与出行提醒
4. 财经消费与价格信息
5. 健康生活与运动建议

目标：

- 从 AI 行业简报升级为私人每日声报
- 频道可在设置页开启 / 关闭
- 播报稿按频道组织
- 不让 AI 凭空生成事实

优先级建议：

1. 天气与出行提醒
2. 健康生活与运动建议
3. AI / 科技热点
4. 本地生活与城市资讯
5. 财经消费与价格信息

### 问题 7：AI 总结与翻译增强

原则：

- 默认不使用 AI
- AI Provider 默认 `none`
- 没有 AI Key 时 App 必须完整可用
- AI 只做翻译、压缩、分类、播报润色
- AI 不生成事实

推荐结构：

```ts
provider: "none" | "ollama" | "deepseek" | "qwen" | "kimi" | "custom"
```

短期：

- 规则版热点总结

中期：

- AI Provider 架构

优先实验：

- Ollama + Qwen / DeepSeek 本地模型

后续可选：

- DeepSeek API
- Qwen API
- Kimi API
- OpenAI-compatible custom endpoint

### 问题 8：缓存、历史记录存留时间与清理策略

优化方向：

- 今日声报缓存：当天有效
- 历史声报：默认最近 7 天
- 新闻缓存：最近一次成功缓存保留 3 天
- 天气缓存：当天有效，失败时可用最近一次成功天气
- 用户设置：长期保存
- 定位设置：长期保存，可手动清除

自动清理：

- App 启动时执行 `cleanupExpiredData()`
- 清理过期今日缓存
- 清理超过保留天数的历史
- 清理过期新闻缓存
- 标记旧天气缓存

手动清理入口：

- 清除今日声报缓存
- 清除历史声报
- 清除新闻缓存
- 清除天气缓存
- 重置所有设置
- 清除全部本地数据

危险操作必须有确认弹窗。

### 问题 9：背景音乐库与电台播放管理

优化方向：

新增页面：

- 音乐库 / 电台

能力：

- 查看背景音乐列表
- 试听音乐
- 选择默认背景音乐
- 导入本地 mp3 / m4a
- 删除用户导入音乐
- 调整背景音乐音量
- 设置循环播放
- 不同播报模式对应不同音乐

重要区分：

- 内置音乐：打包进 APK，不能真正删除，只能隐藏 / 禁用
- 用户导入音乐：复制到 App 私有目录，可删除、重命名、设为默认

可能需要依赖：

- `expo-document-picker`
- `expo-file-system`

---

## 6. 推荐优化路线图

### V1.1：基础体验优化

目标：

```text
打开就准，播得顺，看着舒服。
```

阶段：

1. 天气位置精准度优化
2. 系统 TTS 自然化优化
3. 首页 UI 视觉升级

### V1.2：内容质量优化

目标：

```text
内容更真实、更相关、更适合播报。
```

阶段：

1. RSS 源稳定性与国内源优先
2. 新闻去重、关键词筛选
3. 规则版热点总结与英文标题清洗

### V1.3：频道化每日声报

目标：

```text
从 AI 简报升级成私人每日声报。
```

阶段：

1. 频道类型设计
2. 五个频道设置开关
3. 播报稿按频道组织

频道：

- AI / 科技热点
- 本地生活与城市资讯
- 天气与出行提醒
- 财经消费与价格信息
- 健康生活与运动建议

### V1.4：本地数据管理

目标：

```text
网络不稳也能用，数据可控可清理。
```

阶段：

1. 缓存过期策略
2. 最近一次成功新闻 / 天气缓存
3. 设置页数据管理与手动清理

### V1.5：背景音乐库

目标：

```text
从背景音升级成私人电台氛围系统。
```

阶段：

1. 音乐库页面
2. 试听和选择默认音乐
3. 导入和删除用户音乐
4. 音量控制

### V2.0：智能增强实验

目标：

```text
可选智能增强，但不破坏基础版。
```

阶段：

1. AI Provider 架构，默认 `none`
2. Ollama 本地总结实验
3. DeepSeek / Qwen / Kimi 可选云端总结
4. sherpa-onnx + Kokoro 本地 TTS 实验

---

## 7. 下一个推荐开发阶段

推荐优先做：

```text
V1.1-1：天气位置精准度优化
```

原因：

- 用户已经遇到默认 Tokyo 问题
- 天气是声报第一模块
- 位置不准会直接降低可信度

目标：

- 不再无提示默认 Tokyo
- 增加更多城市
- 支持使用当前位置
- 使用经纬度请求 Open-Meteo
- 位置变更后提示重新生成
- 不做后台定位
- 不持续追踪
- 不上传精确地址

---

## 8. 每次优化阶段完成后的报告格式

后续 AI 完成任何阶段后，必须输出：

```text
1. 创建了哪些文件
2. 修改了哪些文件
3. 是否新增依赖
4. 如何运行
5. 验证结果
6. 是否违反 AGENTS.md
7. 当前风险
8. 下一阶段建议
9. 是否需要提交
```

并且：

```text
不要自动提交。
等待用户确认后再提交。
```

---

## 9. 提交规范

每个阶段一个 commit。

推荐格式：

```text
Improve weather location accuracy
Improve TTS naturalness
Upgrade home UI
Improve RSS reliability
Add rule-based news summary
Add content channels
Add cache cleanup controls
Add background music library
Add AI summary provider architecture
```

提交后必须运行：

```bash
git status
```

确认工作区干净。

---

## 10. 重要提醒

本项目现在已经可以作为自用 APK 基础版继续打磨。

后续不要推翻架构，不要一次性引入 AI、云服务、登录、支付或复杂 native 改造。

正确路线是：

```text
先修体验
再修内容
再修长期使用
最后做智能增强
```
