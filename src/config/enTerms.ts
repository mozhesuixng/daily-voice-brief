// 常见 AI/科技英文术语 → 中文翻译
// 用于 RSS 标题清洗，不接 AI

const TERMS: Record<string, string> = {
  // AI 基础
  'artificial intelligence': '人工智能',
  'machine learning': '机器学习',
  'deep learning': '深度学习',
  'large language model': '大语言模型',
  'natural language processing': '自然语言处理',
  'computer vision': '计算机视觉',
  'reinforcement learning': '强化学习',
  'neural network': '神经网络',
  'generative ai': '生成式AI',
  'foundation model': '基础模型',
  'fine-tuning': '微调',
  'fine tuning': '微调',
  'pretrain': '预训练',
  'pre-train': '预训练',
  'inference': '推理',
  'embedding': '嵌入',
  'tokenizer': '分词器',
  'transformer': 'Transformer架构',
  'attention mechanism': '注意力机制',
  'diffusion model': '扩散模型',
  'rag': '检索增强生成',
  'retrieval augmented generation': '检索增强生成',

  // 模型相关
  'benchmark': '基准测试',
  'hallucination': '幻觉',
  'alignment': '对齐',
  'safety': '安全',
  'guardrail': '护栏',
  'red teaming': '红队测试',
  'multimodal': '多模态',
  'open source': '开源',
  'weights': '权重',
  'checkpoint': '检查点',
  'quantization': '量化',
  'distillation': '蒸馏',
  'mixture of experts': '混合专家',
  'moe': '混合专家',

  // 部署和工程
  'deploy': '部署',
  'deployment': '部署',
  'scaling': '扩展',
  'latency': '延迟',
  'throughput': '吞吐量',
  'orchestration': '编排',
  'pipeline': '流水线',
  'container': '容器',
  'kubernetes': 'K8s',
  'edge computing': '边缘计算',
  'on-device': '端侧',
  'on device': '端侧',
  'offline': '离线',
  'api endpoint': 'API接口',
  'sdk': '开发工具包',

  // 产品和应用
  'copilot': '智能助手',
  'chatbot': '聊天机器人',
  'assistant': '助手',
  'agent': '智能体',
  'autonomous': '自主',
  'workflow': '工作流',
  'automation': '自动化',
  'code generation': '代码生成',
  'code completion': '代码补全',
  'text to image': '文生图',
  'text to video': '文生视频',
  'speech to text': '语音转文字',
  'text to speech': '文字转语音',
};

// 缩写直接映射
const ABBREV: Record<string, string> = {
  'LLM': '大语言模型',
  'AGI': '通用人工智能',
  'SLM': '小语言模型',
  'ML': '机器学习',
  'DL': '深度学习',
  'NLP': '自然语言处理',
  'CV': '计算机视觉',
  'RLHF': '人类反馈强化学习',
  'RL': '强化学习',
  'RAG': '检索增强生成',
  'MCP': '模型上下文协议',
  'LMM': '多模态大模型',
  'VLM': '视觉语言模型',
};

export function translateEnTerms(text: string): string {
  let result = text;

  // 先处理缩写
  for (const [abbr, zh] of Object.entries(ABBREV)) {
    const re = new RegExp(`\\b${abbr}\\b`, 'g');
    result = result.replace(re, zh);
  }

  // 再处理多词短语（按长度降序，优先匹配长词）
  const sorted = Object.entries(TERMS).sort((a, b) => b[0].length - a[0].length);
  for (const [en, zh] of sorted) {
    const re = new RegExp(en.replace(/[-\s]/g, '[\\s-]*'), 'gi');
    result = result.replace(re, zh);
  }

  return result;
}
