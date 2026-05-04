import { useCallback, useEffect, useRef, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SettingOptionGroup } from '../src/components/SettingOptionGroup';
import { SettingToggle } from '../src/components/SettingToggle';
import { CHANNELS, type ChannelId } from '../src/config/channels';
import { CITIES } from '../src/config/cities';
import { MUSIC_OPTIONS } from '../src/config/musicOptions';
import {
  getUserSettings,
  saveUserSettings,
} from '../src/services/storageService';
import { colors, radius, shadows, spacing, typography } from '../src/theme/theme';
import type { UserSettings, WeatherLocation } from '../src/types/settings';

const CITY_OPTIONS = CITIES.map((c) => ({ label: c.name, value: c.id }));
const MUSIC_OPTION_ITEMS = MUSIC_OPTIONS.map((m) => ({ label: m.name, value: m.id }));

export default function SettingsScreen() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [savedHint, setSavedHint] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { getUserSettings().then(setSettings); }, []);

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
      const location: WeatherLocation = { mode: 'manual', cityId: city.id, cityName: city.name, latitude: city.latitude, longitude: city.longitude, timezone: city.timezone };
      const updated = { ...settings, cityId: city.id, cityName: city.name, weatherLocation: location };
      setSettings(updated);
      saveUserSettings(updated);
      showSaved();
    },
    [settings, showSaved],
  );

  if (!settings) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}><Text style={styles.title}>设置</Text><Text style={styles.loadingText}>正在加载设置</Text></View>
      </SafeAreaView>
    );
  }

  const loc = settings.weatherLocation ?? {
    mode: 'manual' as const, cityId: settings.cityId, cityName: settings.cityName,
    latitude: 31.6707, longitude: 118.5061, timezone: 'Asia/Shanghai',
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>设置</Text>
        <Text style={styles.subtitle}>设置自动保存到本机，切换后请重新生成。</Text>

        {savedHint ? (<View style={styles.savedHint}><Text style={styles.savedHintText}>已保存</Text></View>) : null}

        <View style={styles.card}>
          <SettingOptionGroup title="天气城市" options={CITY_OPTIONS} selectedValue={loc.cityId ?? settings.cityId} onSelect={handleSelectCity} />
          <Text style={styles.hint}>位置变更后，请回首页重新生成。</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>播报频道</Text>
          <Text style={styles.sectionDesc}>选择要在每日声报中播报的频道。</Text>
          {CHANNELS.map((ch) => {
            const channelIds = (settings.enabledChannels ?? CHANNELS.filter((c) => c.defaultEnabled).map((c) => c.id)) as ChannelId[];
            const enabled = channelIds.includes(ch.id);
            const toggle = (v: boolean) => {
              const next = v
                ? [...new Set([...channelIds, ch.id])]
                : channelIds.filter((id) => id !== ch.id);
              updateSetting('enabledChannels', next as any);
            };
            return (
              <SettingToggle
                key={ch.id}
                label={ch.name}
                description={ch.description}
                enabled={enabled}
                onToggle={toggle}
              />
            );
          })}
        </View>

        <View style={styles.card}>
          <SettingOptionGroup title="背景音乐" options={MUSIC_OPTION_ITEMS} selectedValue={settings.musicId} onSelect={(v) => updateSetting('musicId', v)} />
        </View>

        <View style={styles.card}>
          <SettingToggle label="AI 文案润色" description="默认关闭。不接 AI 搜索新闻或生成事实。" enabled={settings.useAiPolish} onToggle={(v) => updateSetting('useAiPolish', v)} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  container: { gap: spacing.md, padding: spacing.lg, paddingBottom: spacing.xxl },
  title: { ...typography.hero },
  subtitle: { ...typography.subtitle, marginBottom: 2 },
  loadingText: { ...typography.body, color: colors.textMuted },
  savedHint: { backgroundColor: colors.primarySoft, borderRadius: radius.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  savedHintText: { ...typography.caption, color: colors.primary },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, ...shadows.card, padding: spacing.lg, gap: spacing.md },
  sectionTitle: { ...typography.caption, color: colors.accent },
  sectionDesc: { ...typography.body, color: colors.textSecondary },
  hint: { ...typography.caption, fontStyle: 'italic' },
});
