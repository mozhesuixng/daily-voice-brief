import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AdviceCard } from '../src/components/AdviceCard';
import { MusicToggle } from '../src/components/MusicToggle';
import { NewsCard } from '../src/components/NewsCard';
import { PlayerControls, type PlayStatus } from '../src/components/PlayerControls';
import { ScriptPreview } from '../src/components/ScriptPreview';
import { WeatherCard } from '../src/components/WeatherCard';

import { mockNewsItems, mockSettings, mockWeather } from '../src/config/mockData';
import { useBackgroundMusic } from '../src/hooks/useBackgroundMusic';
import { generateDailyAdvice, generateDailyScript } from '../src/services/scriptService';
import { speakText, stopSpeaking } from '../src/services/speechService';
import { generateWeatherAdvice } from '../src/utils/weatherRules';

// 背景音乐资源：将 mp3 放入 assets/music/ 后，通过 require 引用。
// 如果文件不存在，Metro 打包时会报错，届时请检查 assets/music/ 目录。
// 后续可替换为 commute_beat.mp3 / night_calm.mp3。
const musicSource = require('../assets/music/morning_lofi.mp3');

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

  const music = useBackgroundMusic(musicSource);
  const musicRef = useRef(music);
  musicRef.current = music;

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

  const stopAll = useCallback(() => {
    stopSpeaking();
    music.stop();
    setPlayStatus('idle');
  }, [music]);

  const handlePrimaryAction = useCallback(() => {
    if (playStatus === 'playing') {
      stopAll();
      return;
    }

    if (musicEnabled) {
      music.play();
    }

    speakText(generatedScript, {
      ...TTS_OPTIONS,
      onStart: () => setPlayStatus('playing'),
      onDone: () => {
        music.stop();
        setPlayStatus('idle');
      },
      onStopped: () => {
        music.stop();
        setPlayStatus('idle');
      },
      onError: (msg) => {
        music.stop();
        setPlayStatus('idle');
        Alert.alert('TTS 播报失败', msg);
      },
    });
  }, [playStatus, musicEnabled, music, stopAll]);

  const handleReset = useCallback(() => {
    stopAll();
  }, [stopAll]);

  useEffect(() => {
    if (!musicEnabled && playStatus === 'playing') {
      music.stop();
    }
  }, [musicEnabled, playStatus, music]);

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
