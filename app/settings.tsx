import { useCallback, useEffect, useRef, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SettingOptionGroup } from '../src/components/SettingOptionGroup';
import { SettingToggle } from '../src/components/SettingToggle';
import { CITIES } from '../src/config/cities';
import { MUSIC_OPTIONS } from '../src/config/musicOptions';
import { VOICE_MODES } from '../src/config/voiceModes';
import {
  getUserSettings,
  saveUserSettings,
} from '../src/services/storageService';
import type { UserSettings } from '../src/types/settings';

const CITY_OPTIONS = CITIES.map((c) => ({ label: c.name, value: c.id }));
const VOICE_MODE_OPTIONS = VOICE_MODES.map((v) => ({ label: v.name, value: v.id }));
const MUSIC_OPTION_ITEMS = MUSIC_OPTIONS.map((m) => ({ label: m.name, value: m.id }));

export default function SettingsScreen() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [savedHint, setSavedHint] = useState(false);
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

        <SettingOptionGroup
          title="默认城市"
          options={CITY_OPTIONS}
          selectedValue={settings.cityId}
          onSelect={(value) => {
            const city = CITIES.find((c) => c.id === value);
            updateSetting('cityId', value);
            if (city) updateSetting('cityName', city.name);
          }}
        />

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
