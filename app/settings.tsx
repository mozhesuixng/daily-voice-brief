import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SettingOptionGroup } from '../src/components/SettingOptionGroup';
import { SettingToggle } from '../src/components/SettingToggle';
import { CITIES } from '../src/config/cities';
import { MUSIC_OPTIONS } from '../src/config/musicOptions';
import { VOICE_MODES } from '../src/config/voiceModes';
import { requestCurrentWeatherLocation } from '../src/services/locationService';
import {
  getUserSettings,
  saveUserSettings,
} from '../src/services/storageService';
import type { UserSettings, WeatherLocation } from '../src/types/settings';

const CITY_OPTIONS = CITIES.map((c) => ({ label: c.name, value: c.id }));
const VOICE_MODE_OPTIONS = VOICE_MODES.map((v) => ({ label: v.name, value: v.id }));
const MUSIC_OPTION_ITEMS = MUSIC_OPTIONS.map((m) => ({ label: m.name, value: m.id }));

function locationLabel(loc: WeatherLocation): string {
  if (loc.mode === 'gps') return `当前位置（${loc.cityName}）`;
  return `手动选择（${loc.cityName}）`;
}

export default function SettingsScreen() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [savedHint, setSavedHint] = useState(false);
  const [locating, setLocating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    getUserSettings().then(setSettings);
  }, []);

  const showSaved = useCallback(() => {
    setSavedHint(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setSavedHint(false), 1500);
  }, []);

  const updateSetting = useCallback(
    async <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
      if (!settings) return;
      const updated = { ...settings, [key]: value };
      setSettings(updated);
      await saveUserSettings(updated);
      showSaved();
    },
    [settings, showSaved],
  );

  const handleSelectCity = useCallback(
    (value: string) => {
      const city = CITIES.find((c) => c.id === value);
      if (!city || !settings) return;

      const location: WeatherLocation = {
        mode: 'manual',
        cityId: city.id,
        cityName: city.name,
        latitude: city.latitude,
        longitude: city.longitude,
        timezone: city.timezone,
      };

      const updated = {
        ...settings,
        cityId: city.id,
        cityName: city.name,
        weatherLocation: location,
      };
      setSettings(updated);
      saveUserSettings(updated);
      showSaved();
    },
    [settings, showSaved],
  );

  const handleUseCurrentLocation = useCallback(async () => {
    if (!settings) return;

    setLocating(true);
    try {
      const location = await requestCurrentWeatherLocation();
      const updated = {
        ...settings,
        cityId: location.cityId ?? 'gps',
        cityName: location.cityName,
        weatherLocation: location,
      };
      setSettings(updated);
      await saveUserSettings(updated);
      showSaved();
      Alert.alert('定位成功', `已保存当前位置：${location.cityName}`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : '定位失败';
      Alert.alert('定位失败', msg);
    } finally {
      setLocating(false);
    }
  }, [settings, showSaved]);

  if (!settings) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.title}>设置</Text>
          <Text style={styles.loadingText}>正在加载设置</Text>
        </View>
      </SafeAreaView>
    );
  }

  const loc = settings.weatherLocation ?? {
    mode: 'manual' as const,
    cityId: settings.cityId,
    cityName: settings.cityName,
    latitude: 39.9042,
    longitude: 116.4074,
    timezone: 'Asia/Shanghai',
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>设置</Text>
        <Text style={styles.subtitle}>
          设置自动保存到本机，切换后重新生成今日声报即可生效。
        </Text>

        {savedHint ? (
          <View style={styles.savedHint}>
            <Text style={styles.savedHintText}>设置已保存</Text>
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>天气位置</Text>
          <Text style={styles.sectionDesc}>
            当前：{locationLabel(loc)}
          </Text>

          <Pressable
            onPress={handleUseCurrentLocation}
            disabled={locating}
            style={[styles.gpsButton, locating && styles.gpsButtonDisabled]}
          >
            <Text style={styles.gpsButtonText}>
              {locating ? '正在定位...' : '使用当前位置'}
            </Text>
          </Pressable>

          <SettingOptionGroup
            title="手动选择城市"
            options={CITY_OPTIONS}
            selectedValue={loc.cityId ?? settings.cityId}
            onSelect={handleSelectCity}
          />

          <Text style={styles.locationHint}>
            位置变更后，请回到首页点击「重新生成今日声报」以应用新位置。
          </Text>
        </View>

        <SettingOptionGroup
          title="播报模式"
          options={VOICE_MODE_OPTIONS}
          selectedValue={settings.voiceModeId}
          onSelect={(value) => updateSetting('voiceModeId', value)}
        />

        <SettingOptionGroup
          title="背景音乐"
          options={MUSIC_OPTION_ITEMS}
          selectedValue={settings.musicId}
          onSelect={(value) => updateSetting('musicId', value)}
        />

        <SettingToggle
          label="AI 文案润色"
          description="默认关闭。开启后可使用 AI 优化播报稿文采，不接 OpenAI 基础模型以外的能力，不搜新闻、不上传全文。"
          enabled={settings.useAiPolish}
          onToggle={(value) => updateSetting('useAiPolish', value)}
        />

        <View style={styles.noticeBox}>
          <Text style={styles.noticeTitle}>提醒说明</Text>
          <Text style={styles.noticeText}>
            更改设置后，请回到首页点击「重新生成今日声报」以使用新设置生成声报。
          </Text>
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
    gap: 18,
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
    marginBottom: 2,
  },
  loadingText: {
    color: '#8c7257',
    fontSize: 15,
  },
  savedHint: {
    backgroundColor: '#dfeccf',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  savedHintText: {
    color: '#4a6830',
    fontSize: 13,
    fontWeight: '600',
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    color: '#9a5317',
    fontSize: 15,
    fontWeight: '700',
  },
  sectionDesc: {
    color: '#6d6156',
    fontSize: 14,
  },
  gpsButton: {
    alignItems: 'center',
    backgroundColor: '#9a5317',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  gpsButtonDisabled: {
    opacity: 0.5,
  },
  gpsButtonText: {
    color: '#fffaf4',
    fontSize: 15,
    fontWeight: '600',
  },
  locationHint: {
    color: '#8b7b67',
    fontSize: 13,
    lineHeight: 18,
  },
  noticeBox: {
    backgroundColor: '#fffaf4',
    borderColor: '#f0dfc4',
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
    padding: 16,
  },
  noticeTitle: {
    color: '#9a5317',
    fontSize: 14,
    fontWeight: '700',
  },
  noticeText: {
    color: '#6d6156',
    fontSize: 14,
    lineHeight: 21,
  },
});
