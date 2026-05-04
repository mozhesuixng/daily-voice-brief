# Daily Voice Brief 开发日志

## 项目概述

2026 年 5 月 3-5 日，历时 3 天，从零构建了一个功能完整的 Android 自用 APK。

最终交付：天气 + RSS 新闻 + 5 频道播报 + AI 可选增强 + 系统 TTS 分段朗读 + 背景音乐 + 本地缓存 + 音乐库 + 数据管理。

---

## 阶段 0-3：项目基础（Day 1 上午）

| 阶段 | 内容 | 提交 |
|---|---|---|
| 0 | 仓库基础结构、AGENTS.md、README.md、.gitignore | Initial commit |
| 1 | Expo + React Native + TypeScript + Expo Router 项目骨架 | `feat(项目初始化)` |
| 2+3 | 首页/历史/设置 Mock UI，组件拆分（9 个组件） | `feat(Mock UI)` |

**关键决策**：技术栈固定为 Expo 托管模式 + TypeScript，不引入任何云服务。

---

## 阶段 4-6：核心功能（Day 1 下午）

| 阶段 | 内容 | 提交 |
|---|---|---|
| 4 | 规则播报稿生成（weatherRules, newsRules, scriptService） | `Add rule-based daily script generation` |
| 5 | 系统 TTS 播放（expo-speech 接入，停止/完成回调） | `Add system TTS playback` |
| 6 | 背景音乐（expo-audio，低音量循环，mp3 兜底） | `Add background music playback` |

**经验教训**：
- expo-audio 的 Hook API 比 expo-av 更适合 React 模式
- 音乐文件缺失时不能静态 require，需要 try-catch 包裹（`musicAssets.ts`）

---

## 阶段 7-9：数据接入（Day 1 晚）

| 阶段 | 内容 | 提交 |
|---|---|---|
| 7 | Open-Meteo 真实天气，WMO 天气码→中文，fallback 兜底 | `Add weather integration` |
| 8 | RSS 新闻 5 源接入，fast-xml-parser，RSS/Atom 双格式 | `Add RSS news integration` |
| 9 | AsyncStorage 本地缓存，同日优先，历史 7 条，重新生成 | `Add local cache and history` |

**踩坑**：天气卡片加载态和失败态要分别处理，避免网络慢时白屏。

---

## 阶段 10-11：设置与打包（Day 1 深夜）

| 阶段 | 内容 | 提交 |
|---|---|---|
| 10 | 设置页真实持久化，城市/播报/音乐联动首页 | `Persist user settings` |
| 11 | EAS Build 配置，eas.json，Android 包名 | `Configure Android APK build` |

**关键决策**：设置页每改一个选项立刻写 AsyncStorage，首页重新生成时读取最新设置。

---

## V1.1-1：天气位置精准度（Day 2 凌晨）

**问题**：默认城市 Tokyo，用户看不到自己城市的天气。

**方案**：
- 扩展至 12 个中国城市，默认改北京
- 尝试 GPS 定位（expo-location）→ 不稳定 → 最终改手动固定城市

**最终方案**：
- 4 个固定城市：马鞍山、南京、上海、杭州
- 去掉 GPS 定位，代码更简洁
- `weatherLocation` 结构保留，兼容旧数据

**教训**：expo-location 在真机上不稳定（超时、权限问题），自用 App 固定城市比 GPS 靠谱。

---

## V1.1-2：系统 TTS 自然度优化（Day 2 上午）

| 优化项 | 手段 |
|---|---|
| 播报稿口语化 | 开场/天气/新闻/结束改写为电台主播风格 |
| 文本归一化 | 缩写展开（AI→A I）、URL 去除、温度范围转换 |
| 分段朗读 | 5 段式，段间自然停顿（最终 460ms） |
| 多播报模式 | 先做 5 种 → 用户嫌多 → 精简为 1 种活力播报 |

**教训**：播报模式多了没意义，自用 App 一种就够。语音选择的提升远大于参数微调。

---

## V1.1-1.1：定位稳定性增强（Day 2 上午）

尝试增强 GPS 稳定性（服务检查、lastKnownPosition、超时控制），但真机仍然不稳定。最终在当天晚些时候决定彻底移除 GPS，改固定城市。

---

## V1.1-3：App 图标 + UI 视觉升级（Day 2 下午）

| 改动 | 效果 |
|---|---|
| App 图标替换 | 用自定义图标生成 4 种尺寸 |
| 主题系统 | `theme.ts` 统一颜色/间距/圆角/阴影/字体 |
| 首页 UI | 电台风格 Hero、圆形播放按钮为视觉焦点 |
| 底部 TabBar | 暖橙色激活态、emoji 图标 |

**设计方向**：早晨电台、日出暖色、深蓝+暖橙+奶白。

**教训**：图标文件比较大（~1.8MB），后续可以压缩。

---

## V2.0-1 到 V2.0-5：本地离线 TTS 实验（Day 2 下午/晚）

**目标**：接入 sherpa-onnx + Piper 中文 ONNX 模型，实现真正离线 TTS。

**过程**：
1. 安装 react-native-sherpa-onnx-offline-tts
2. 下载 Piper zh_CN-huayan-medium 模型（61MB ONNX + 355 个 espeak-ng-data 文件）
3. 创建 ttsProviderService 双 Provider 架构
4. 反复调试 native module 检测、模型路径、ZIP 打包
5. 构建 development APK

**结论**：**放弃。** 原因：
- Native module 初始化导致闪退
- 模型路径在运行时不可靠
- Expo Go 无法测试，development build 排除障碍困难
- 复杂度远超收益

**宝贵经验**：
- Expo 托管模式下接自定义 native module 风险极高
- 模型文件体积和加载时间对自用 App 不划算
- 系统 TTS 调优 + Google TTS 引擎已足够好

**最终决定**：回退到 V1.1 基础，放弃 V2.0 实验分支，保留语音选择优化。

---

## V1.2-V1.3：新闻质量 + 频道化（Day 2 深夜 / Day 3）

| 改动 | 内容 |
|---|---|
| 英文翻译词典 | 60+ AI 科技术语英→中（LLM→大语言模型等） |
| 新闻去重 | Jaccard 相似度 > 0.4 视为重复 |
| HTML 清洗 | HTML 彻底剥离 |
| 三级 fallback | 实时 RSS → 3 天缓存 → mock |
| 5 频道系统 | 天气/AI科技/健康/本地生活/财经 |
| 频道开关 | 设置页独立 toggle，默认全开 |
| 频道 RSS | 10 个源按频道分类抓取 |

---

## V1.4-V1.5：数据管理 + 音乐库（Day 3）

| 改动 | 内容 |
|---|---|
| 缓存管理 | 启动自动清理、设置页手动清除、确认弹窗 |
| 音乐库页面 | 试听、导入本地 mp3、删除导入音乐 |
| 音量滑块 | 背景音量 0-100% |
| expo-document-picker | 唯一新增依赖（V1.5） |

---

## V2.0：AI Provider 架构（Day 3 下午/晚）

**迭代过程**：

| 版本 | 内容 | 问题 |
|---|---|---|
| V1 | DeepSeek + 自定义，API Key 输入 | AbortSignal.timeout 不兼容 RN |
| V2 | 修 timeout，加诊断 | 各频道独立调 AI，6 次调用太慢 |
| V3 | 一稿生成，单次 AI 调用 | DeepSeek reasoning tokens 耗尽配额 |
| V4 | 增加 max_tokens 到 4096/8192 | 内容空 → token 不够 |
| V5 | **最终版**：翻译 + 一键全文生成 + 状态提示 | ✅ 跑通 |

**最终架构**：
```
所有频道规则版内容 → 1 次 AI 调用 → 完整电台播报稿
                                            ↓
                                    按【频道名】拆分
                                            ↓
                                    分段 TTS 朗读
```

**AI 状态提示**：首页常驻显示是否可用及原因（未开启/缺 Key/缺 URL/缺模型名）。

---

## V2.0.0 收尾（Day 3 深夜）

| 改动 | 内容 |
|---|---|
| 语速调整 | rate 1.05→1.0 |
| README.md | 完整项目展示 |
| AGENTS.md | 更新至当前状态 |
| DEVLOG.md | 本文档 |

---

## 统计

| 指标 | 数值 |
|---|---|
| 总提交数 | 约 80+ commits |
| 文件数 | 约 50+ 源文件 |
| 代码行数 | 约 4000+ 行 TypeScript/TSX |
| 依赖数 | 13 个运行时依赖 |
| 实验分支 | 2 个（GPS 定位、本地离线 TTS）|
| 放弃的功能 | GPS 定位、本地离线 TTS、ChatTTS 局域网服务 |
| 有效 EAS 构建 | 4 次（2 development + 2 preview）|

## 核心经验

1. **先 mock 再真实** — UI 用 mock 数据跑通再接 API
2. **网络不稳是常态** — 每个外部数据源都要有 fallback
3. **Expo 托管模式有边界** — 自定义 native module 风险高
4. **参数微调边际递减** — 系统 TTS 的底子由语音引擎决定
5. **AI 是增值不是必须** — 没 Key 时 App 完全正常使用
6. **一次调用优于多次** — AI 一稿生成比逐频道调用快 5 倍
7. **固定优于动态** — 自用 App 固定城市比 GPS 靠谱 10 倍
8. **每阶段都要可运行** — 不攒到最后一口气提交
