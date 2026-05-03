import { useCallback, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { HistoryBriefItem } from '../src/components/HistoryBriefItem';
import { speakText, stopSpeaking } from '../src/services/speechService';
import { getBriefHistory } from '../src/services/storageService';
import type { DailyBrief } from '../src/types/brief';

function formatWeatherSummary(brief: DailyBrief): string {
  const w = brief.weather;
  return `${w.weatherText} ${w.temperatureMin}°C - ${w.temperatureMax}°C`;
}

const TTS_OPTIONS = {
  rate: 0.9,
  pitch: 1.05,
  language: 'zh-CN',
};

export default function HistoryScreen() {
  const [history, setHistory] = useState<DailyBrief[] | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [playingDate, setPlayingDate] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    const data = await getBriefHistory();
    setHistory(data);
    setLoaded(true);
  }, []);

  if (!loaded) {
    loadHistory();
  }

  const handlePlay = useCallback(
    (date: string, script: string) => {
      if (playingDate === date) {
        stopSpeaking();
        setPlayingDate(null);
        return;
      }

      setPlayingDate(date);
      speakText(script, {
        ...TTS_OPTIONS,
        onDone: () => setPlayingDate(null),
        onStopped: () => setPlayingDate(null),
        onError: () => setPlayingDate(null),
      });
    },
    [playingDate],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>历史声报</Text>
        <Text style={styles.subtitle}>
          最近 7 天声报记录，数据保存在本机。
        </Text>

        {!loaded ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>正在加载历史记录</Text>
          </View>
        ) : history && history.length > 0 ? (
          <View style={styles.list}>
            {history.map((brief) => (
              <HistoryBriefItem
                key={brief.id}
                date={brief.date}
                city={brief.cityName}
                weatherSummary={formatWeatherSummary(brief)}
                newsCount={brief.news.length}
                adviceSummary={brief.advice}
                status="playable"
                script={brief.script}
                onPlay={() => handlePlay(brief.date, brief.script)}
                isPlaying={playingDate === brief.date}
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>还没有历史声报</Text>
            <Text style={styles.emptyText}>
              生成今日声报后，历史记录会自动保存在这里。最多保留最近 7 天。
            </Text>
          </View>
        )}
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
  emptyCard: {
    backgroundColor: '#fffaf4',
    borderColor: '#eadcc8',
    borderRadius: 20,
    borderWidth: 1,
    gap: 8,
    padding: 24,
  },
  emptyTitle: {
    color: '#2f241b',
    fontSize: 17,
    fontWeight: '700',
  },
  emptyText: {
    color: '#6d6156',
    fontSize: 15,
    lineHeight: 22,
  },
});
