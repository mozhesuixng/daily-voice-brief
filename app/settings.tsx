import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { router } from 'expo-router';
import { SettingOptionGroup } from '../src/components/SettingOptionGroup';
import { SettingToggle } from '../src/components/SettingToggle';
import { AI_PROVIDERS } from '../src/config/aiProviders';
import { CHANNELS, type ChannelId } from '../src/config/channels';
import { CITIES } from '../src/config/cities';
import { MUSIC_OPTIONS } from '../src/config/musicOptions';
import {
  clearAllData,
  clearNewsCache,
  clearTodayBrief,
  getUserSettings,
  resetSettings,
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

        <Pressable onPress={() => router.push('/music')} style={styles.card}>
          <Text style={styles.sectionTitle}>音乐库</Text>
          <Text style={styles.sectionDesc}>试听、选择背景音乐，导入本地 mp3。</Text>
        </Pressable>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>AI 增强</Text>
          <Text style={styles.sectionDesc}>可选 AI 翻译英文标题、润色播报稿。不接 AI 搜索新闻或生成事实。</Text>

          <SettingOptionGroup
            title="AI Provider"
            options={AI_PROVIDERS.map((p) => ({ label: p.name, value: p.id }))}
            selectedValue={settings.aiProvider ?? 'none'}
            onSelect={(v) => updateSetting('aiProvider', v)}
          />

          {(settings.aiProvider && settings.aiProvider !== 'none') ? (
            <>
              <TextInput
                style={styles.input}
                value={settings.aiApiKey ?? ''}
                onChangeText={(v) => updateSetting('aiApiKey', v)}
                placeholder="API Key（本地存储，不上传）"
                secureTextEntry
                autoCapitalize="none"
              />
              <Text style={styles.hint}>支持 OpenAI、DeepSeek 等兼容 API。URL 需包含 /v1。</Text>
              {settings.aiProvider === 'custom' ? (
                <>
                  <TextInput
                    style={styles.input}
                    value={settings.aiBaseUrl ?? ''}
                    onChangeText={(v) => updateSetting('aiBaseUrl', v)}
                    placeholder="API Base URL（如 https://api.deepseek.com/v1）"
                    autoCapitalize="none"
                  />
                  <TextInput
                    style={styles.input}
                    value={settings.aiModel ?? ''}
                    onChangeText={(v) => updateSetting('aiModel', v)}
                    placeholder="模型名（如 deepseek-chat）"
                    autoCapitalize="none"
                  />
                </>
              ) : null}
              <SettingToggle
                label="AI 文案润色"
                description="开启后，AI 会在生成播报稿时翻译英文标题并润色文稿。API Key 仅存本机。"
                enabled={settings.useAiPolish}
                onToggle={(v) => updateSetting('useAiPolish', v)}
              />
            </>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>数据管理</Text>
          <Pressable onPress={() => {
            Alert.alert('清除今日缓存', '确定清除今日声报缓存？', [
              { text: '取消', style: 'cancel' },
              { text: '确定', onPress: () => clearTodayBrief().then(() => Alert.alert('已清除')) },
            ]);
          }} style={styles.dangerBtn}><Text style={styles.dangerText}>清除今日缓存</Text></Pressable>
          <Pressable onPress={() => {
            Alert.alert('清除新闻缓存', '确定清除缓存的新闻？', [
              { text: '取消', style: 'cancel' },
              { text: '确定', onPress: () => clearNewsCache().then(() => Alert.alert('已清除')) },
            ]);
          }} style={styles.dangerBtn}><Text style={styles.dangerText}>清除新闻缓存</Text></Pressable>
          <Pressable onPress={() => {
            Alert.alert('重置设置', '所有设置将恢复默认，确定继续？', [
              { text: '取消', style: 'cancel' },
              { text: '重置', style: 'destructive', onPress: () => resetSettings().then(() => Alert.alert('已重置，请重启 App')) },
            ]);
          }} style={styles.dangerBtn}><Text style={styles.dangerText}>重置所有设置</Text></Pressable>
          <Pressable onPress={() => {
            Alert.alert('清除全部数据', '将清除缓存、历史和新闻，但保留设置。确定继续？', [
              { text: '取消', style: 'cancel' },
              { text: '清除', style: 'destructive', onPress: () => clearAllData().then(() => Alert.alert('已清除全部数据')) },
            ]);
          }} style={styles.dangerBtn}><Text style={styles.dangerText}>清除全部数据</Text></Pressable>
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
  dangerBtn: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingVertical: 10, paddingHorizontal: spacing.md },
  dangerText: { fontSize: 13, color: colors.danger },
  input: {
    backgroundColor: colors.background, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: spacing.md, paddingVertical: 10, fontSize: 14, color: colors.text,
  },
});
