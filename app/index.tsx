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
import { diagnoseAI, polishScript, translateNews, type AiStatus } from '../src/services/aiService';
import { preloadVoice, speakSegments, speakText, stopSpeaking } from '../src/services/speechService';
import {
  addBriefToHistory,
  cleanupExpiredData,
  clearTodayBrief,
  getTodayBrief,
  getUserSettings,
  saveTodayBrief,
} from '../src/services/storageService';
import { getTodayWeather } from '../src/services/weatherService';
import { colors, radius, shadows, spacing, typography } from '../src/theme/theme';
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
  const loc = settings.weatherLocation;
  if (loc && loc.mode === 'manual') return loc;
  return {
    mode: 'manual',
    cityId: 'maanshan',
    cityName: '马鞍山',
    latitude: 31.6707,
    longitude: 118.5061,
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
  cityId: 'maanshan',
  cityName: '马鞍山',
  voiceModeId: 'warm_morning',
  musicId: 'morning_lofi',
  useAiPolish: false,
  maxNewsCount: 3,
  weatherLocation: {
    mode: 'manual',
    cityId: 'maanshan',
    cityName: '马鞍山',
    latitude: 31.6707,
    longitude: 118.5061,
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
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);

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

  const [generatedScript, setGeneratedScript] = useState('');
  const [scriptSegments, setScriptSegments] = useState<string[]>([]);

  useEffect(() => {
    generateDailyScript({ date: todayDate, cityName: weather.cityName, weather, news, settings: userSettings }).then(setGeneratedScript);
    generateDailyScriptSegments({ date: todayDate, cityName: weather.cityName, weather, news, settings: userSettings }).then(setScriptSegments);
  }, [weather, news, todayDate, userSettings]);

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
      if (isRegenerate) { setRegenerating(true); await clearTodayBrief(); }
      setWeatherLoading(true); setWeatherError(null);
      setNewsLoading(true); setNewsError(null);
      setFromCache(false); setLocationMismatch(false);
      const loc = getLocationFromSettings(currentSettings);
      const weatherPromise = getTodayWeather(loc).then((data) => { setWeatherData(data); return data; })
        .catch((e) => { setWeatherError(e instanceof Error ? e.message : '天气获取失败'); return fallbackWeather; })
        .finally(() => setWeatherLoading(false));
      const newsPromise = getLatestAiNews(currentSettings.maxNewsCount).then((items) => { setNewsData(items); return items; })
        .catch((e) => { setNewsError(e instanceof Error ? e.message : '新闻获取失败'); return fallbackNews; })
        .finally(() => setNewsLoading(false));
      let [finalWeather, finalNews] = await Promise.all([weatherPromise, newsPromise]);

      if (currentSettings.useAiPolish && currentSettings.aiProvider && currentSettings.aiProvider !== 'none' && currentSettings.aiApiKey) {
        try { finalNews = await translateNews(finalNews, { provider: currentSettings.aiProvider as any, apiKey: currentSettings.aiApiKey, baseUrl: currentSettings.aiBaseUrl, model: currentSettings.aiModel }); }
        catch (e) { console.warn('[AI] 翻译失败:', e instanceof Error ? e.message : e); }
      }

      const advice = generateDailyAdvice(finalWeather, finalNews);
      let script = await generateDailyScript({ date: todayDate, cityName: finalWeather.cityName, weather: finalWeather, news: finalNews, settings: currentSettings });

      if (currentSettings.useAiPolish && currentSettings.aiProvider && currentSettings.aiProvider !== 'none' && currentSettings.aiApiKey) {
        try { script = await polishScript(script, { provider: currentSettings.aiProvider as any, apiKey: currentSettings.aiApiKey, baseUrl: currentSettings.aiBaseUrl, model: currentSettings.aiModel }); }
        catch (e) { console.warn('[AI] 润色失败:', e instanceof Error ? e.message : e); }
      }
      const brief = buildDailyBrief(todayDate, finalWeather, finalNews, advice, script, currentSettings);
      await saveTodayBrief(brief);
      await addBriefToHistory(brief);
      if (isRegenerate) setRegenerating(false);
    },
    [todayDate],
  );

  const fetchAndGenerateRef = useRef(fetchAndGenerate);
  fetchAndGenerateRef.current = fetchAndGenerate;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const data = await getUserSettings();
      if (cancelled) return;
      setSettings(data);
      setMusicEnabled(isMusicEnabled(data.musicId));
      setAiStatus(diagnoseAI(data));
      const cached = await getTodayBrief();
      if (cached && cached.date === todayDate) {
        setWeatherData(cached.weather); setWeatherLoading(false);
        setNewsData(cached.news); setNewsLoading(false);
        setFromCache(true);
        const currentLoc = getLocationFromSettings(data);
        if (cached.cityName !== currentLoc.cityName) setLocationMismatch(true);
        return;
      }
      await fetchAndGenerateRef.current(false, data);
    }
    load();
    preloadVoice();
    cleanupExpiredData();
    return () => { cancelled = true; };
  }, [todayDate]);

  const handleRegenerate = useCallback(() => { fetchAndGenerate(true, settingsRef.current); }, [fetchAndGenerate]);
  const statusText = useMemo(() => {
    switch (playStatus) { case 'playing': return '播放中'; case 'paused': return '已暂停'; default: return '准备播放'; }
  }, [playStatus]);

  const stopAll = useCallback(() => { stopSpeaking(); music.stop(); setPlayStatus('idle'); }, [music]);

  const handlePrimaryAction = useCallback(() => {
    if (playStatus === 'playing') { stopAll(); return; }
    if (musicEnabled) music.play();

    const segments = scriptSegmentsRef.current;
    const fullScript = generatedScriptRef.current;
    const opts = { rate: voiceMode.rate, pitch: voiceMode.pitch, language: voiceMode.language, pauseMs: 460,
      onStart: () => setPlayStatus('playing'),
      onDone: () => { music.stop(); setPlayStatus('idle'); },
      onStopped: () => { music.stop(); setPlayStatus('idle'); },
      onError: (msg: string) => { music.stop(); setPlayStatus('idle'); Alert.alert('播报错误', msg); },
    };
    if (segments && segments.length > 0) speakSegments(segments, opts);
    else speakText(fullScript, opts);
  }, [playStatus, musicEnabled, music, voiceMode, stopAll]);

  const handleReset = useCallback(() => { stopAll(); }, [stopAll]);

  useEffect(() => { if (!musicEnabled && playStatus === 'playing') music.stop(); }, [musicEnabled, playStatus, music]);

  const isLoading = weatherLoading || newsLoading;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.heroDate}>
            {todayDate.replace(/-/g, ' / ')}
          </Text>
          <Text style={styles.heroTitle}>每日声报</Text>
          <Text style={styles.heroSubtitle}>
            早晨好，今天为你整理好了天气和资讯，支持语音播报。
          </Text>
          <View style={styles.cityRow}>
            <View style={styles.cityDot} />
            <Text style={styles.cityLabel}>{weather.cityName}</Text>
          </View>
        </View>

        {/* Main Player */}
        <View style={styles.playerCard}>
          <View style={styles.playerGlow} />
          <PlayerControls
            playStatus={playStatus}
            statusText={statusText}
            onPrimaryAction={handlePrimaryAction}
            onReset={handleReset}
          />
          <View style={styles.musicRow}>
            <MusicToggle enabled={musicEnabled} onToggle={setMusicEnabled} />
          </View>
        </View>

        {/* Status Hints */}
        {aiStatus ? (
          <View style={[styles.hintCard, aiStatus.configured ? styles.aiOn : styles.aiOff]}>
            <Text style={[styles.hintText, aiStatus.configured ? styles.aiTextOn : styles.aiTextOff]}>
              {aiStatus.configured ? `🤖 AI：${aiStatus.reason}` : `AI 未启用：${aiStatus.reason}`}
            </Text>
          </View>
        ) : null}

        {fromCache ? (
          <View style={styles.hintCard}>
            <Text style={styles.hintText}>已加载今日缓存，设置变更后请重新生成。</Text>
          </View>
        ) : null}
        {locationMismatch ? (
          <View style={styles.warnCard}>
            <Text style={styles.warnText}>位置已更改为{getLocationFromSettings(userSettings).cityName}，请重新生成。</Text>
          </View>
        ) : null}
        {regenerating ? (
          <View style={styles.hintCard}>
            <Text style={styles.hintText}>正在重新生成今日声报…</Text>
          </View>
        ) : null}

        {/* Loading */}
        {isLoading && !fromCache ? (
          <View style={styles.loadingCard}>
            <Text style={styles.loadingText}>正在整理今日声报…</Text>
          </View>
        ) : null}

        {/* Content Cards */}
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
              <View style={styles.hintCard}><Text style={styles.hintText}>天气获取失败，已使用备用信息。</Text></View>
            ) : null}
            <NewsCard items={news} />
            {showNewsFallbackHint ? (
              <View style={styles.hintCard}><Text style={styles.hintText}>新闻获取失败，已使用备用内容。</Text></View>
            ) : null}
            <AdviceCard advice={dailyAdvice} />
            <ScriptPreview
              expanded={scriptExpanded}
              script={generatedScript}
              onToggle={() => setScriptExpanded((v) => !v)}
            />
          </>
        ) : null}

        {/* Regenerate */}
        <Pressable
          onPress={handleRegenerate}
          disabled={regenerating}
          style={[styles.regenerateBtn, regenerating && styles.regenerateBtnDisabled]}
        >
          <Text style={styles.regenerateBtnText}>
            {regenerating ? '重新生成中…' : '重新生成今日声报'}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  container: { gap: spacing.md, padding: spacing.lg, paddingBottom: spacing.xxl },
  // Hero
  hero: {
    paddingTop: spacing.md,
    gap: spacing.xs,
  },
  heroDate: {
    ...typography.eyebrow,
  },
  heroTitle: {
    ...typography.hero,
  },
  heroSubtitle: {
    ...typography.subtitle,
    marginTop: 2,
  },
  cityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  cityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  cityLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  // Player
  playerCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    ...shadows.player,
    padding: spacing.xl,
    marginTop: spacing.xs,
    overflow: 'hidden',
  },
  playerGlow: {
    position: 'absolute',
    top: -40,
    left: '20%',
    width: '60%',
    height: 80,
    backgroundColor: colors.accentSoft,
    borderRadius: 40,
    opacity: 0.5,
  },
  musicRow: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.borderWarm,
  },
  // Hints
  hintCard: {
    backgroundColor: colors.accentLight,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  hintText: { ...typography.caption, textAlign: 'center', color: colors.warning },
  aiOn: { backgroundColor: colors.primarySoft },
  aiOff: { backgroundColor: colors.accentLight },
  aiTextOn: { color: colors.primary },
  aiTextOff: { color: colors.warning },
  warnCard: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  warnText: { ...typography.caption, textAlign: 'center', color: colors.warning },
  loadingCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    ...shadows.card,
    padding: spacing.xl,
    alignItems: 'center',
  },
  loadingText: { ...typography.body, color: colors.textSecondary },
  // Regenerate
  regenerateBtn: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1.5,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
  },
  regenerateBtnDisabled: { opacity: 0.4 },
  regenerateBtnText: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '600',
  },
});
