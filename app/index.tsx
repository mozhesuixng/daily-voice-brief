import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AdviceCard } from '../src/components/AdviceCard';
import { MusicToggle } from '../src/components/MusicToggle';
import { NewsCard } from '../src/components/NewsCard';
import { PlayerControls, type PlayStatus } from '../src/components/PlayerControls';
import { ScriptPreview } from '../src/components/ScriptPreview';
import { WeatherCard } from '../src/components/WeatherCard';

import { mockNewsItems, mockWeather } from '../src/config/mockData';
import { DEFAULT_MUSIC_SOURCE } from '../src/config/musicAssets';
import { isMusicEnabled } from '../src/config/musicOptions';
import { getVoiceModeById } from '../src/config/voiceModes';
import { useBackgroundMusic } from '../src/hooks/useBackgroundMusic';
import { getLatestAiNews } from '../src/services/rssService';
import { generateDailyAdvice, generateDailyScript, generateDailyScriptSegments } from '../src/services/scriptService';
import { speakSegments, speakText, stopSpeaking } from '../src/services/speechService';
import {
  addBriefToHistory,
  clearTodayBrief,
  getTodayBrief,
  getUserSettings,
  saveTodayBrief,
} from '../src/services/storageService';
import { getTodayWeather } from '../src/services/weatherService';
import type { DailyBrief } from '../src/types/brief';
import type { NewsItem } from '../src/types/news';
import type { UserSettings, WeatherLocation } from '../src/types/settings';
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

function getLocationFromSettings(settings: UserSettings): WeatherLocation {
  if (settings.weatherLocation) return settings.weatherLocation;

  return {
    mode: 'manual',
    cityId: settings.cityId,
    cityName: settings.cityName,
    latitude: 39.9042,
    longitude: 116.4074,
    timezone: 'Asia/Shanghai',
  };
}

function buildDailyBrief(
  date: string,
  weather: WeatherSummary,
  news: NewsItem[],
  advice: string,
  script: string,
  settings: UserSettings,
): DailyBrief {
  return {
    id: `${date}-${weather.cityName}-${Date.now()}`,
    date,
    cityName: weather.cityName,
    weather,
    news,
    advice,
    script,
    voiceModeId: settings.voiceModeId,
    musicId: settings.musicId,
    createdAt: new Date().toISOString(),
  };
}

const DEFAULT_SETTINGS: UserSettings = {
  cityId: 'beijing',
  cityName: '北京',
  voiceModeId: 'warm_morning',
  musicId: 'morning_lofi',
  useAiPolish: false,
  maxNewsCount: 3,
  weatherLocation: {
    mode: 'manual',
    cityId: 'beijing',
    cityName: '北京',
    latitude: 39.9042,
    longitude: 116.4074,
    timezone: 'Asia/Shanghai',
  },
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

  const [fromCache, setFromCache] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [locationMismatch, setLocationMismatch] = useState(false);

  const music = useBackgroundMusic(DEFAULT_MUSIC_SOURCE);

  const weather: WeatherSummary = weatherData ?? fallbackWeather;
  const news: NewsItem[] = newsData ?? fallbackNews;
  const showWeatherFallbackHint = weatherError !== null;
  const showNewsFallbackHint =
    newsError !== null || (!newsLoading && newsData !== null && newsData.length === 0);

  const todayDate = useMemo(() => getTodayDate(), []);

  const userSettings: UserSettings = settings;

  const voiceMode = useMemo(
    () => getVoiceModeById(userSettings.voiceModeId),
    [userSettings.voiceModeId],
  );

  const generatedScript = useMemo(
    () =>
      generateDailyScript({
        date: todayDate,
        cityName: weather.cityName,
        weather,
        news,
        settings: userSettings,
      }),
    [weather, news, todayDate, userSettings],
  );

  const scriptSegments = useMemo(
    () =>
      generateDailyScriptSegments({
        date: todayDate,
        cityName: weather.cityName,
        weather,
        news,
        settings: userSettings,
      }),
    [weather, news, todayDate, userSettings],
  );

  const dailyAdvice = useMemo(() => generateDailyAdvice(weather, news), [weather, news]);
  const weatherAdvice = useMemo(() => generateWeatherAdvice(weather), [weather]);

  const scriptSegmentsRef = useRef(scriptSegments);
  scriptSegmentsRef.current = scriptSegments;
  const generatedScriptRef = useRef(generatedScript);
  generatedScriptRef.current = generatedScript;
  const settingsRef = useRef(userSettings);
  settingsRef.current = userSettings;

  const fetchAndGenerate = useCallback(
    async (isRegenerate: boolean, currentSettings: UserSettings) => {
      if (isRegenerate) {
        setRegenerating(true);
        await clearTodayBrief();
      }

      setWeatherLoading(true);
      setWeatherError(null);
      setNewsLoading(true);
      setNewsError(null);
      setFromCache(false);
      setLocationMismatch(false);

      const loc = getLocationFromSettings(currentSettings);

      const weatherPromise = getTodayWeather(loc)
        .then((data) => {
          setWeatherData(data);
          return data;
        })
        .catch((e) => {
          const msg = e instanceof Error ? e.message : '天气获取失败';
          setWeatherError(msg);
          console.warn('天气获取失败，已使用默认天气:', msg);
          return fallbackWeather;
        })
        .finally(() => setWeatherLoading(false));

      const newsPromise = getLatestAiNews(currentSettings.maxNewsCount)
        .then((items) => {
          setNewsData(items);
          return items;
        })
        .catch((e) => {
          const msg = e instanceof Error ? e.message : '新闻获取失败';
          setNewsError(msg);
          console.warn('新闻获取失败，已使用默认新闻:', msg);
          return fallbackNews;
        })
        .finally(() => setNewsLoading(false));

      const [finalWeather, finalNews] = await Promise.all([weatherPromise, newsPromise]);

      const advice = generateDailyAdvice(finalWeather, finalNews);
      const script = generateDailyScript({
        date: todayDate,
        cityName: finalWeather.cityName,
        weather: finalWeather,
        news: finalNews,
        settings: currentSettings,
      });

      const brief = buildDailyBrief(
        todayDate,
        finalWeather,
        finalNews,
        advice,
        script,
        currentSettings,
      );
      await saveTodayBrief(brief);
      await addBriefToHistory(brief);

      if (isRegenerate) {
        setRegenerating(false);
      }
    },
    [todayDate],
  );

  const fetchAndGenerateRef = useRef(fetchAndGenerate);
  fetchAndGenerateRef.current = fetchAndGenerate;

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const userSettingsData = await getUserSettings();
      if (cancelled) return;
      setSettings(userSettingsData);
      setMusicEnabled(isMusicEnabled(userSettingsData.musicId));

      const cached = await getTodayBrief();

      if (cached && cached.date === todayDate) {
        setWeatherData(cached.weather);
        setWeatherLoading(false);
        setNewsData(cached.news);
        setNewsLoading(false);
        setFromCache(true);

        const currentLoc = getLocationFromSettings(userSettingsData);
        if (cached.cityName !== currentLoc.cityName) {
          setLocationMismatch(true);
        }
        return;
      }

      await fetchAndGenerateRef.current(false, userSettingsData);
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [todayDate]);

  const handleRegenerate = useCallback(() => {
    fetchAndGenerate(true, settingsRef.current);
  }, [fetchAndGenerate]);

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

    const segments = scriptSegmentsRef.current;
    const fullScript = generatedScriptRef.current;

    if (segments && segments.length > 0) {
      speakSegments(segments, {
        rate: voiceMode.rate,
        pitch: voiceMode.pitch,
        language: voiceMode.language,
        pauseMs: 450,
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
    } else {
      speakText(fullScript, {
        rate: voiceMode.rate,
        pitch: voiceMode.pitch,
        language: voiceMode.language,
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
    }
  }, [playStatus, musicEnabled, music, voiceMode, stopAll]);

  const handleReset = useCallback(() => {
    stopAll();
  }, [stopAll]);

  useEffect(() => {
    if (!musicEnabled && playStatus === 'playing') {
      music.stop();
    }
  }, [musicEnabled, playStatus, music]);

  const isLoading = weatherLoading || newsLoading;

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

        {fromCache ? (
          <View style={styles.hintCard}>
            <Text style={styles.hintText}>
              已加载今日缓存。设置变更后请重新生成以应用新设置。
            </Text>
          </View>
        ) : null}

        {locationMismatch ? (
          <View style={styles.warnCard}>
            <Text style={styles.warnText}>
              天气位置已更改为{getLocationFromSettings(userSettings).cityName}
              ，请重新生成今日声报。
            </Text>
          </View>
        ) : null}

        {regenerating ? (
          <View style={styles.loadingCard}>
            <Text style={styles.loadingText}>正在重新生成今日声报</Text>
          </View>
        ) : null}

        {isLoading && !fromCache ? (
          <>
            <View style={styles.loadingCard}>
              <Text style={styles.loadingText}>正在获取天气</Text>
            </View>
            <View style={styles.loadingCard}>
              <Text style={styles.loadingText}>正在获取 AI 热点</Text>
            </View>
          </>
        ) : null}

        {!isLoading ? (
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
                <Text style={styles.hintText}>天气获取失败，已使用默认天气信息。</Text>
              </View>
            ) : null}

            <NewsCard items={news} />

            {showNewsFallbackHint ? (
              <View style={styles.hintCard}>
                <Text style={styles.hintText}>新闻获取失败或为空，已使用默认新闻。</Text>
              </View>
            ) : null}
          </>
        ) : null}

        <AdviceCard advice={dailyAdvice} />

        <MusicToggle enabled={musicEnabled} onToggle={setMusicEnabled} />

        <ScriptPreview
          expanded={scriptExpanded}
          script={generatedScript}
          onToggle={() => setScriptExpanded((current) => !current)}
        />

        <Pressable
          onPress={handleRegenerate}
          disabled={regenerating}
          style={[styles.regenerateButton, regenerating && styles.regenerateButtonDisabled]}
        >
          <Text style={styles.regenerateText}>
            {regenerating ? '重新生成中...' : '重新生成今日声报'}
          </Text>
        </Pressable>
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
  warnCard: {
    backgroundColor: '#fef3e0',
    borderColor: '#e8c870',
    borderRadius: 14,
    borderWidth: 1,
    padding: 10,
  },
  warnText: {
    color: '#8b6914',
    fontSize: 13,
    textAlign: 'center',
  },
  regenerateButton: {
    alignItems: 'center',
    borderColor: '#dcc6aa',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  regenerateButtonDisabled: {
    opacity: 0.5,
  },
  regenerateText: {
    color: '#7d5d40',
    fontSize: 15,
    fontWeight: '600',
  },
});
