import { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SettingOptionGroup } from '../src/components/SettingOptionGroup';
import { SettingToggle } from '../src/components/SettingToggle';

const CITIES = [
  { label: '东京', value: 'tokyo' },
  { label: '北京', value: 'beijing' },
  { label: '上海', value: 'shanghai' },
  { label: '深圳', value: 'shenzhen' },
  { label: '杭州', value: 'hangzhou' },
];

const VOICE_MODES = [
  { label: '温柔晨间', value: 'warm_morning' },
  { label: '专业简报', value: 'professional' },
  { label: '极简助手', value: 'minimal' },
  { label: '深夜电台', value: 'night_radio' },
  { label: '元气通勤', value: 'commute' },
];

const MUSIC_OPTIONS = [
  { label: '关闭', value: 'none' },
  { label: '清晨 Lo-fi', value: 'morning_lofi' },
  { label: '通勤节奏', value: 'commute_beat' },
  { label: '夜间舒缓', value: 'night_calm' },
];

export default function SettingsScreen() {
  const [city, setCity] = useState('tokyo');
  const [voiceMode, setVoiceMode] = useState('warm_morning');
  const [music, setMusic] = useState('morning_lofi');
  const [aiPolish, setAiPolish] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>设置</Text>
        <Text style={styles.subtitle}>
          当前版本设置仅保存在页面状态中，不写入本地缓存。后续阶段接入 AsyncStorage 后会持久化。
        </Text>

        <SettingOptionGroup
          title="默认城市"
          options={CITIES}
          selectedValue={city}
          onSelect={setCity}
        />

        <SettingOptionGroup
          title="播报模式"
          options={VOICE_MODES}
          selectedValue={voiceMode}
          onSelect={setVoiceMode}
        />

        <SettingOptionGroup
          title="背景音乐"
          options={MUSIC_OPTIONS}
          selectedValue={music}
          onSelect={setMusic}
        />

        <SettingToggle
          label="AI 文案润色"
          description="默认关闭。开启后可使用 AI 优化播报稿文采，不接 OpenAI 基础模型以外的能力，不搜新闻、不上传全文。"
          enabled={aiPolish}
          onToggle={setAiPolish}
        />

        <View style={styles.noticeBox}>
          <Text style={styles.noticeTitle}>提醒说明</Text>
          <Text style={styles.noticeText}>
            当前版本暂不做推送提醒。后续可加入每日定时提醒功能，不依赖第三方推送服务。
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
