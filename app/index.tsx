import { useMemo, useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AdviceCard } from '../src/components/AdviceCard';
import { MusicToggle } from '../src/components/MusicToggle';
import { NewsCard } from '../src/components/NewsCard';
import { PlayerControls, type PlayStatus } from '../src/components/PlayerControls';
import { ScriptPreview } from '../src/components/ScriptPreview';
import { WeatherCard } from '../src/components/WeatherCard';

import { mockNewsItems, mockSettings, mockWeather } from '../src/config/mockData';
import { generateDailyAdvice, generateDailyScript } from '../src/services/scriptService';
import { speakText, stopSpeaking } from '../src/services/speechService';
import { generateWeatherAdvice } from '../src/utils/weatherRules';

const todayDate = '2026-05-03';

const dailyAdvice = generateDailyAdvice(mockWeather, mockNewsItems);

const generatedScript = generateDailyScript({
  date: todayDate,
  cityName: mockWeather.cityName,
  weather: mockWeather,
  news: mockNewsItems,
  settings: mockSettings,
});

const weatherAdvice = generateWeatherAdvice(mockWeather);

const TTS_OPTIONS = {
  rate: 0.9,
  pitch: 1.05,
  language: 'zh-CN',
};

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
    if (playStatus === 'playing') {
      stopSpeaking();
      setPlayStatus('idle');
      return;
    }

    speakText(generatedScript, {
      ...TTS_OPTIONS,
      onStart: () => setPlayStatus('playing'),
      onDone: () => setPlayStatus('idle'),
      onStopped: () => setPlayStatus('idle'),
      onError: (msg) => {
        setPlayStatus('idle');
        Alert.alert('TTS 播报失败', msg);
      },
    });
  };

  const handleReset = () => {
    stopSpeaking();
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
          city={mockWeather.cityName}
          condition={mockWeather.weatherText}
          temperatureRange={`${mockWeather.temperatureMin}°C - ${mockWeather.temperatureMax}°C`}
          rainHint={`降雨概率 ${mockWeather.rainProbability}%，${mockWeather.advice}`}
          commuteAdvice={weatherAdvice}
        />

        <NewsCard items={mockNewsItems} />

        <AdviceCard advice={dailyAdvice} />

        <MusicToggle enabled={musicEnabled} onToggle={setMusicEnabled} />

        <ScriptPreview
          expanded={scriptExpanded}
          script={generatedScript}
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
