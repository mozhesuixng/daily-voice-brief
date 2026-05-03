import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AdviceCard } from '../src/components/AdviceCard';
import { MusicToggle } from '../src/components/MusicToggle';
import { NewsCard } from '../src/components/NewsCard';
import { PlayerControls, type PlayStatus } from '../src/components/PlayerControls';
import { ScriptPreview } from '../src/components/ScriptPreview';
import { WeatherCard } from '../src/components/WeatherCard';

import { getDefaultCity } from '../src/config/cities';
import { mockNewsItems, mockSettings, mockWeather } from '../src/config/mockData';
import { DEFAULT_MUSIC_SOURCE } from '../src/config/musicAssets';
import { useBackgroundMusic } from '../src/hooks/useBackgroundMusic';
import { getLatestAiNews } from '../src/services/rssService';
import { generateDailyAdvice, generateDailyScript } from '../src/services/scriptService';
import { speakText, stopSpeaking } from '../src/services/speechService';
import { getTodayWeather } from '../src/services/weatherService';
import type { NewsItem } from '../src/types/news';
import type { WeatherSummary } from '../src/types/weather';
import { generateWeatherAdvice } from '../src/utils/weatherRules';

const fallbackWeather: WeatherSummary = mockWeather;
const fallbackNews: NewsItem[] = mockNewsItems;

function getTodayDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const TTS_OPTIONS = {
  rate: 0.9,
  pitch: 1.05,
  language: 'zh-CN',
};

export default function HomeScreen() {
  const [playStatus, setPlayStatus] = useState<PlayStatus>('idle');
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [scriptExpanded, setScriptExpanded] = useState(false);

  const [weatherData, setWeatherData] = useState<WeatherSummary | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const [newsData, setNewsData] = useState<NewsItem[] | null>(null);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState<string | null>(null);

  const music = useBackgroundMusic(DEFAULT_MUSIC_SOURCE);

  const weather: WeatherSummary = weatherData ?? fallbackWeather;
  const news: NewsItem[] = newsData ?? fallbackNews;
  const showWeatherFallbackHint = weatherError !== null;
  const showNewsFallbackHint = newsError !== null || (!newsLoading && newsData !== null && newsData.length === 0);

  const todayDate = useMemo(() => getTodayDate(), []);

  const generatedScript = useMemo(
    () =>
      generateDailyScript({
        date: todayDate,
        cityName: weather.cityName,
        weather,
        news,
        settings: mockSettings,
      }),
    [weather, news, todayDate],
  );

  const dailyAdvice = useMemo(
    () => generateDailyAdvice(weather, news),
    [weather, news],
  );

  const weatherAdvice = useMemo(() => generateWeatherAdvice(weather), [weather]);

  const generatedScriptRef = useRef(generatedScript);
  generatedScriptRef.current = generatedScript;

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      setWeatherLoading(true);
      setWeatherError(null);
      setNewsLoading(true);
      setNewsError(null);

      const city = getDefaultCity();

      const weatherPromise = getTodayWeather(city).then((data) => {
        if (!cancelled) setWeatherData(data);
      }).catch((e) => {
        if (!cancelled) {
          const msg = e instanceof Error ? e.message : '天气获取失败';
          setWeatherError(msg);
          console.warn('天气获取失败，已使用默认天气:', msg);
        }
      }).finally(() => {
        if (!cancelled) setWeatherLoading(false);
      });

      const newsPromise = getLatestAiNews(3).then((items) => {
        if (!cancelled) setNewsData(items);
      }).catch((e) => {
        if (!cancelled) {
          const msg = e instanceof Error ? e.message : '新闻获取失败';
          setNewsError(msg);
          console.warn('新闻获取失败，已使用默认新闻:', msg);
        }
      }).finally(() => {
        if (!cancelled) setNewsLoading(false);
      });

      await Promise.allSettled([weatherPromise, newsPromise]);
    }

    fetchData();

    return () => {
      cancelled = true;
    };
  }, []);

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

    speakText(generatedScriptRef.current, {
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
            轻量、温暖、可一眼读完的晨间简报。天气来自 Open-Meteo，新闻来自 RSS。
          </Text>
        </View>

        <PlayerControls
          playStatus={playStatus}
          statusText={statusText}
          onPrimaryAction={handlePrimaryAction}
          onReset={handleReset}
        />

        {weatherLoading ? (
          <View style={styles.loadingCard}>
            <Text style={styles.loadingText}>正在获取天气</Text>
          </View>
        ) : (
          <>
            <WeatherCard
              city={weather.cityName}
              condition={weather.weatherText}
              temperatureRange={`${weather.temperatureMin}°C - ${weather.temperatureMax}°C`}
              rainHint={`降雨概率 ${weather.rainProbability}%，${weather.advice}`}
              commuteAdvice={weatherAdvice}
            />

            {showWeatherFallbackHint ? (
              <View style={styles.hintCard}>
                <Text style={styles.hintText}>
                  天气获取失败，已使用默认天气信息。
                </Text>
              </View>
            ) : null}
          </>
        )}

        {newsLoading ? (
          <View style={styles.loadingCard}>
            <Text style={styles.loadingText}>正在获取 AI 热点</Text>
          </View>
        ) : (
          <>
            <NewsCard items={news} />

            {showNewsFallbackHint ? (
              <View style={styles.hintCard}>
                <Text style={styles.hintText}>
                  新闻获取失败或为空，已使用默认新闻。
                </Text>
              </View>
            ) : null}
          </>
        )}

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
  loadingCard: {
    backgroundColor: '#fffaf4',
    borderColor: '#eadcc8',
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
  },
  loadingText: {
    color: '#8c7257',
    fontSize: 15,
    textAlign: 'center',
  },
  hintCard: {
    backgroundColor: '#fdf6e8',
    borderColor: '#e8d5be',
    borderRadius: 14,
    borderWidth: 1,
    padding: 10,
  },
  hintText: {
    color: '#8b7b67',
    fontSize: 13,
    textAlign: 'center',
  },
});
