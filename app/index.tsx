import { useMemo, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AdviceCard } from '../src/components/AdviceCard';
import { MusicToggle } from '../src/components/MusicToggle';
import { NewsCard, type NewsItem } from '../src/components/NewsCard';
import { PlayerControls, type PlayStatus } from '../src/components/PlayerControls';
import { ScriptPreview } from '../src/components/ScriptPreview';
import { WeatherCard } from '../src/components/WeatherCard';

const weatherMock = {
  city: '东京',
  condition: '晴转多云',
  temperatureRange: '18°C - 24°C',
  rainHint: '降雨概率 20%，今天不用特地带伞。',
  commuteAdvice: '早晚温差轻微，通勤时穿轻薄外套会更舒服。',
};

const newsMock: NewsItem[] = [
  {
    title: '端侧 AI 能力继续加速落地',
    source: '量子位',
    summary: '多家厂商把模型能力继续压缩到移动端，应用体验更强调响应速度与离线可用性。',
  },
  {
    title: 'AI Agent 工具链开始走向轻量协作',
    source: '机器之心',
    summary: '团队更关注任务拆分、流程透明和低门槛集成，而不是单点炫技能力。',
  },
  {
    title: '企业部署 AI 时更重视成本与稳定性',
    source: 'InfoQ',
    summary: '今年的行业讨论明显更偏向长期运营，关注可维护性、准确率和基础设施成本。',
  },
];

const adviceMock = '先处理最重要的一件事，把节奏稳住，今天就会顺很多。';

const scriptMock = `早上好，这里是你的每日声报。

今天东京天气晴转多云，气温在 18 到 24 度之间，降雨概率不高，可以轻装出门。

AI 热点方面，端侧 AI 继续推进，轻量化 Agent 工具链开始升温，企业也更关注稳定落地与成本控制。

今天的建议是，先做最重要的一件事，把注意力留给真正关键的任务。`;

export default function HomeScreen() {
  const [playStatus, setPlayStatus] = useState<PlayStatus>('idle');
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [scriptExpanded, setScriptExpanded] = useState(false);

  const statusText = useMemo(() => {
    switch (playStatus) {
      case 'playing':
        return '播放中';
      case 'paused':
        return '已暂停';
      default:
        return '未播放';
    }
  }, [playStatus]);

  const handlePrimaryAction = () => {
    setPlayStatus((current) => {
      if (current === 'playing') {
        return 'paused';
      }

      return 'playing';
    });
  };

  const handleReset = () => {
    setPlayStatus('idle');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Daily Voice Brief</Text>
          <Text style={styles.title}>每日声报</Text>
          <Text style={styles.subtitle}>
            轻量、温暖、可一眼读完的晨间简报。当前页面全部使用 mock 数据演示交互。
          </Text>
        </View>

        <PlayerControls
          playStatus={playStatus}
          statusText={statusText}
          onPrimaryAction={handlePrimaryAction}
          onReset={handleReset}
        />

        <WeatherCard
          city={weatherMock.city}
          condition={weatherMock.condition}
          temperatureRange={weatherMock.temperatureRange}
          rainHint={weatherMock.rainHint}
          commuteAdvice={weatherMock.commuteAdvice}
        />

        <NewsCard items={newsMock} />

        <AdviceCard advice={adviceMock} />

        <MusicToggle enabled={musicEnabled} onToggle={setMusicEnabled} />

        <ScriptPreview
          expanded={scriptExpanded}
          script={scriptMock}
          onToggle={() => setScriptExpanded((current) => !current)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4ede3',
  },
  container: {
    gap: 16,
    padding: 20,
    paddingBottom: 32,
  },
  hero: {
    gap: 8,
    paddingTop: 4,
  },
  eyebrow: {
    color: '#8b7b67',
    fontSize: 13,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  title: {
    color: '#2f241b',
    fontSize: 34,
    fontWeight: '700',
  },
  subtitle: {
    color: '#6f6257',
    fontSize: 15,
    lineHeight: 23,
  },
});
