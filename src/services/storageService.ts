import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DailyBrief } from '../types/brief';
import type { UserSettings } from '../types/settings';

const TODAY_BRIEF_KEY = 'DAILY_BRIEF_TODAY';
const HISTORY_KEY = 'DAILY_BRIEF_HISTORY';
const SETTINGS_KEY = 'USER_SETTINGS';
const MAX_HISTORY = 7;

function safeParse<T>(json: string | null, fallback: T): T {
  if (!json) return fallback;
  try {
    return JSON.parse(json) as T;
  } catch {
    console.warn('AsyncStorage 数据解析失败，已使用默认值');
    return fallback;
  }
}

export async function saveTodayBrief(brief: DailyBrief): Promise<void> {
  try {
    await AsyncStorage.setItem(TODAY_BRIEF_KEY, JSON.stringify(brief));
  } catch (e) {
    console.warn('保存今日声报缓存失败:', e);
  }
}

export async function getTodayBrief(): Promise<DailyBrief | null> {
  try {
    const json = await AsyncStorage.getItem(TODAY_BRIEF_KEY);
    return safeParse<DailyBrief | null>(json, null);
  } catch (e) {
    console.warn('读取今日声报缓存失败:', e);
    return null;
  }
}

export async function clearTodayBrief(): Promise<void> {
  try {
    await AsyncStorage.removeItem(TODAY_BRIEF_KEY);
  } catch (e) {
    console.warn('清除今日声报缓存失败:', e);
  }
}

export async function getBriefHistory(): Promise<DailyBrief[]> {
  try {
    const json = await AsyncStorage.getItem(HISTORY_KEY);
    return safeParse<DailyBrief[]>(json, []);
  } catch (e) {
    console.warn('读取历史声报失败:', e);
    return [];
  }
}

async function saveBriefHistory(briefs: DailyBrief[]): Promise<void> {
  try {
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(briefs));
  } catch (e) {
    console.warn('保存历史声报失败:', e);
  }
}

export async function addBriefToHistory(brief: DailyBrief): Promise<void> {
  try {
    const history = await getBriefHistory();

    const filtered = history.filter((b) => b.date !== brief.date);
    filtered.unshift(brief);

    const trimmed = filtered.slice(0, MAX_HISTORY);
    await saveBriefHistory(trimmed);
  } catch (e) {
    console.warn('添加历史声报失败:', e);
  }
}

export async function clearBriefHistory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(HISTORY_KEY);
  } catch (e) {
    console.warn('清除历史声报失败:', e);
  }
}

export function getDefaultUserSettings(): UserSettings {
  return {
    cityId: 'maanshan',
    cityName: '马鞍山',
    voiceModeId: 'warm_morning',
    musicId: 'morning_lofi',
    useAiPolish: false,
    maxNewsCount: 3,
    voiceId: '',
    weatherLocation: {
      mode: 'manual',
      cityId: 'maanshan',
      cityName: '马鞍山',
      latitude: 31.6707,
      longitude: 118.5061,
      timezone: 'Asia/Shanghai',
    },
  };
}

function ensureWeatherLocation(settings: UserSettings): UserSettings {
  if (settings.weatherLocation) return settings;

  return {
    ...settings,
    weatherLocation: {
      mode: 'manual',
      cityId: 'maanshan',
      cityName: '马鞍山',
      latitude: 31.6707,
      longitude: 118.5061,
      timezone: 'Asia/Shanghai',
    },
  };
}

export async function getUserSettings(): Promise<UserSettings> {
  try {
    const json = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!json) return getDefaultUserSettings();
    const parsed = safeParse<UserSettings>(json, getDefaultUserSettings());
    const merged = { ...getDefaultUserSettings(), ...parsed };
    return ensureWeatherLocation(merged);
  } catch (e) {
    console.warn('读取用户设置失败:', e);
    return getDefaultUserSettings();
  }
}

export async function saveUserSettings(settings: UserSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn('保存用户设置失败:', e);
  }
}

// 新闻缓存（3天有效）
const NEWS_CACHE_KEY = 'NEWS_CACHE';
const NEWS_CACHE_MAX_AGE = 3 * 24 * 60 * 60 * 1000;

export async function getCachedNews(): Promise<import('../types/news').NewsItem[]> {
  try {
    const json = await AsyncStorage.getItem(NEWS_CACHE_KEY);
    if (!json) return [];
    const data = safeParse<{ items: import('../types/news').NewsItem[]; ts: number }>(json, { items: [], ts: 0 });
    if (Date.now() - data.ts > NEWS_CACHE_MAX_AGE) return [];
    return data.items;
  } catch { return []; }
}

export async function saveCachedNews(items: import('../types/news').NewsItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(NEWS_CACHE_KEY, JSON.stringify({ items, ts: Date.now() }));
  } catch { /* */ }
}
