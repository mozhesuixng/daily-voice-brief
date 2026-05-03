import { useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { HistoryBriefItem } from '../src/components/HistoryBriefItem';

type MockRecord = {
  date: string;
  city: string;
  weatherSummary: string;
  newsCount: number;
  adviceSummary: string;
  status: 'generated' | 'playable';
  script: string;
};

const historyMock: MockRecord[] = [
  {
    date: '2026-05-03',
    city: '东京',
    weatherSummary: '晴转多云 18°C - 24°C',
    newsCount: 3,
    adviceSummary: '先处理最重要的一件事，把节奏稳住，今天就会顺很多。',
    status: 'playable',
    script: '早上好，这里是你的每日声报。今天东京天气晴转多云，气温在 18 到 24 度之间，降雨概率不高，可以轻装出门。AI 热点方面，端侧 AI 继续推进，轻量化 Agent 工具链开始升温，企业也更关注稳定落地与成本控制。今天的建议是，先做最重要的一件事，把注意力留给真正关键的任务。',
  },
  {
    date: '2026-05-02',
    city: '东京',
    weatherSummary: '阴转小雨 15°C - 20°C',
    newsCount: 2,
    adviceSummary: '今天记得带伞出门，优先处理室内任务会比较从容。',
    status: 'playable',
    script: '早上好，这里是你的每日声报。今天东京阴转小雨，气温 15 到 20 度，降雨概率 70%，建议带伞出门。AI 热点方面，开源小模型生态持续丰富，开发者工具链更关注可观测性。今天的建议是，把室内任务排在前面，雨天更适合专注深度工作。',
  },
  {
    date: '2026-05-01',
    city: '北京',
    weatherSummary: '晴朗 22°C - 30°C',
    newsCount: 3,
    adviceSummary: '天气转热，注意防晒补水，适合早起高效工作。',
    status: 'generated',
    script: '早上好，这里是你的每日声报。今天北京晴朗，气温 22 到 30 度，紫外线较强，建议防晒和补水。AI 热点方面，多模态能力在移动端加速落地，企业智能体从概念验证转向生产部署。今天建议利用好上午的整块时间，把重要事项尽早推进。',
  },
  {
    date: '2026-04-30',
    city: '上海',
    weatherSummary: '多云 20°C - 26°C',
    newsCount: 3,
    adviceSummary: '舒适的天气适合高效工作，别忘了午间活动一下。',
    status: 'playable',
    script: '早上好，这里是你的每日声报。今天上海多云，气温 20 到 26 度，舒适宜人。AI 热点方面，推理效率优化成为各团队关注重点，模型量化与蒸馏技术更趋成熟。今天的建议是把握舒适天气，把精力留给最重要的任务。',
  },
  {
    date: '2026-04-29',
    city: '深圳',
    weatherSummary: '阵雨 24°C - 29°C',
    newsCount: 2,
    adviceSummary: '阵雨频繁，今天适合室内活动，出行注意路面湿滑。',
    status: 'generated',
    script: '早上好，这里是你的每日声报。今天深圳阵雨，气温 24 到 29 度，降雨概率 65%，建议减少户外活动。AI 热点方面，边缘计算与端侧推理结合带来新应用场景，隐私优先方案受到更多关注。今天的建议是安排好室内工作，把节奏放稳。',
  },
  {
    date: '2026-04-28',
    city: '杭州',
    weatherSummary: '阴天 17°C - 23°C',
    newsCount: 3,
    adviceSummary: '早晚微凉，加件薄外套出门刚好。',
    status: 'playable',
    script: '早上好，这里是你的每日声报。今天杭州阴天，气温 17 到 23 度，早晚微凉，建议穿薄外套。AI 热点方面，AI 编程助手从代码补全走向任务协作，开发者体验成为差异化关键。今天的建议是关注工具链升级，用新工具提升效率。',
  },
  {
    date: '2026-04-27',
    city: '东京',
    weatherSummary: '晴天 19°C - 26°C',
    newsCount: 3,
    adviceSummary: '晴朗好天气，非常适合轻装出行和户外活动。',
    status: 'generated',
    script: '早上好，这里是你的每日声报。今天东京晴天，气温 19 到 26 度，适合轻装出行。AI 热点方面，Agent 编排框架开始关注容错与重试机制，生产环境稳定性成为落地关键。今天的建议是趁着好天气，处理那些一直拖延的小事。',
  },
];

export default function HistoryScreen() {
  const [, setTick] = useState(0);

  const handlePlay = (date: string) => {
    Alert.alert('Mock 提示', `${date} 声报模拟播放，当前版本不接真实 TTS。`);
    setTick((t) => t + 1);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>历史声报</Text>
        <Text style={styles.subtitle}>
          最近 7 天声报记录。当前为 mock 数据，不读写本地缓存。
        </Text>
        <View style={styles.list}>
          {historyMock.map((record) => (
            <HistoryBriefItem
              key={record.date}
              date={record.date}
              city={record.city}
              weatherSummary={record.weatherSummary}
              newsCount={record.newsCount}
              adviceSummary={record.adviceSummary}
              status={record.status}
              script={record.script}
              onPlay={() => handlePlay(record.date)}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f6efe6',
  },
  container: {
    gap: 12,
    padding: 20,
    paddingBottom: 32,
  },
  title: {
    color: '#2f241b',
    fontSize: 28,
    fontWeight: '700',
  },
  subtitle: {
    color: '#6d6156',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 4,
  },
  list: {
    gap: 12,
  },
});
