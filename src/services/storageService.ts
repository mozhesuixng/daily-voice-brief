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
    aiProvider: 'none',
    aiApiKey: '',
    aiBaseUrl: '',
    aiModel: '',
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

export async function clearNewsCache(): Promise<void> {
  try { await AsyncStorage.removeItem(NEWS_CACHE_KEY); } catch { /* */ }
}

// 频道新闻缓存
const CHANNEL_NEWS_PREFIX = 'CHANNEL_NEWS_';
const CHANNEL_NEWS_MAX_AGE = 3 * 24 * 60 * 60 * 1000;

export async function getCachedChannelNews(channel: string): Promise<import('../types/news').NewsItem[]> {
  try {
    const json = await AsyncStorage.getItem(CHANNEL_NEWS_PREFIX + channel);
    if (!json) return [];
    const data = safeParse<{ items: import('../types/news').NewsItem[]; ts: number }>(json, { items: [], ts: 0 });
    if (Date.now() - data.ts > CHANNEL_NEWS_MAX_AGE) return [];
    return data.items;
  } catch { return []; }
}

export async function saveCachedChannelNews(channel: string, items: import('../types/news').NewsItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(CHANNEL_NEWS_PREFIX + channel, JSON.stringify({ items, ts: Date.now() }));
  } catch { /* */ }
}

export async function clearAllData(): Promise<void> {
  try { await AsyncStorage.multiRemove([TODAY_BRIEF_KEY, HISTORY_KEY, NEWS_CACHE_KEY]); } catch { /* */ }
}

export async function resetSettings(): Promise<void> {
  try { await AsyncStorage.removeItem(SETTINGS_KEY); } catch { /* */ }
}

export async function cleanupExpiredData(): Promise<void> {
  // 清理过期的今日缓存（非今天日期）
  try {
    const cached = await getTodayBrief();
    if (cached) {
      const today = new Date().toISOString().slice(0, 10);
      if (cached.date !== today) {
        await clearTodayBrief();
      }
    }
  } catch { /* */ }

  // 清理过期的新闻缓存（getCachedNews 自带 3 天过期检查）
  try { await getCachedNews(); } catch { /* */ }
}

// 用户音乐列表
const USER_MUSIC_KEY = 'USER_MUSIC_LIST';

export type UserMusicItem = {
  id: string;
  name: string;
  uri: string;
  builtin: boolean;
};

const BUILTIN_MUSIC: UserMusicItem[] = [
  { id: 'morning_lofi', name: '清晨 Lo-fi', uri: '', builtin: true },
];

export async function getUserMusicList(): Promise<UserMusicItem[]> {
  try {
    const json = await AsyncStorage.getItem(USER_MUSIC_KEY);
    const items = safeParse<UserMusicItem[]>(json, []);
    return [...BUILTIN_MUSIC, ...items.filter((m) => !m.builtin)];
  } catch { return BUILTIN_MUSIC; }
}

export async function addUserMusic(item: UserMusicItem): Promise<void> {
  try {
    const list = await getUserMusicList();
    if (list.some((m) => m.name === item.name)) return;
    list.push(item);
    const userItems = list.filter((m) => !m.builtin);
    await AsyncStorage.setItem(USER_MUSIC_KEY, JSON.stringify(userItems));
  } catch { /* */ }
}

export async function removeUserMusic(id: string): Promise<void> {
  try {
    const list = await getUserMusicList();
    const filtered = list.filter((m) => !(m.id === id && !m.builtin));
    const userItems = filtered.filter((m) => !m.builtin);
    await AsyncStorage.setItem(USER_MUSIC_KEY, JSON.stringify(userItems));
  } catch { /* */ }
}
