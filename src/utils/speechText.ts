export function normalizeTextForSpeech(text: string): string {
  if (!text) return '';

  let result = text;

  // 移除 URL
  result = result.replace(/https?:\/\/\S+/g, '');

  // 常见英文缩写展开，让 TTS 逐字母朗读
  result = result.replace(/\bOpenAI\b/g, 'Open A I');
  result = result.replace(/\bChatGPT\b/g, 'Chat G P T');
  result = result.replace(/\bGPT\b/g, 'G P T');
  result = result.replace(/(?<![A-Z])AI(?![A-Za-z])/g, 'A I');
  result = result.replace(/\bRSS\b/g, 'R S S');
  result = result.replace(/\bGPU\b/g, 'G P U');
  result = result.replace(/\bCPU\b/g, 'C P U');
  result = result.replace(/\bAPI\b/g, 'A P I');
  result = result.replace(/\bTTS\b/g, 'T T S');
  result = result.replace(/\bLLM\b/g, 'L L M');
  result = result.replace(/\bVoIP\b/g, 'Voice over I P');

  // 温度范围：18-24°C → 18到24度
  result = result.replace(/(\d+)\s*[-–—]\s*(\d+)\s*[°℃]?\s*[Cc]/g, '$1到$2度');
  result = result.replace(/(\d+)\s*[-–—]\s*(\d+)\s*度/g, '$1到$2度');
  result = result.replace(/(\d+)\s*[°℃]\s*[Cc]/g, '$1度');

  // °C / ℃ → 度
  result = result.replace(/[°℃]\s*C?/g, '度');

  // 列表符号
  result = result.replace(/^[•·▪▸●○◆◇▪]\s*/gm, '');
  result = result.replace(/^[\d一二三四五六七八九十]+[、．.]\s*/gm, '');
  result = result.replace(/^第\d+条[，,]\s*/gm, '');

  // Markdown 符号
  result = result.replace(/\*\*/g, '');
  result = result.replace(/__/g, '');
  result = result.replace(/#{1,6}\s/g, '');
  result = result.replace(/```[\s\S]*?```/g, '');
  result = result.replace(/`([^`]+)`/g, '$1');

  // 英文冒号 → 中文冒号
  result = result.replace(/:\s*/g, '：');

  // 多余符号清理
  result = result.replace(/[<>{}[\]|\\^~]/g, ' ');
  result = result.replace(/…{2,}/g, '…');
  result = result.replace(/！+/g, '！');
  result = result.replace(/？+/g, '？');

  // 连续空格和换行清理
  result = result.replace(/\s+/g, ' ');
  result = result.replace(/\n{2,}/g, '\n');

  // 去除首尾空白
  result = result.trim();

  // 防御 undefined / NaN
  if (result.includes('undefined') || result.includes('NaN')) return '';

  return result;
}
