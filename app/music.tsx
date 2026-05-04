import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';

import { useBackgroundMusic } from '../src/hooks/useBackgroundMusic';
import {
  type UserMusicItem,
  addUserMusic,
  getUserMusicList,
  removeUserMusic,
  saveUserSettings,
  getUserSettings,
} from '../src/services/storageService';
import { colors, radius, shadows, spacing, typography } from '../src/theme/theme';

export default function MusicScreen() {
  const [musicList, setMusicList] = useState<UserMusicItem[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.2);

  const bgMusic = useBackgroundMusic(null);

  const loadList = useCallback(async () => {
    const list = await getUserMusicList();
    setMusicList(list);
  }, []);

  useEffect(() => { loadList(); }, [loadList]);

  const handleTest = useCallback((item: UserMusicItem) => {
    if (playingId === item.id) {
      bgMusic.stopTest();
      setPlayingId(null);
      return;
    }
    setPlayingId(item.id);
    if (item.builtin) {
      const src = require('../assets/music/morning_lofi.mp3');
      bgMusic.playTest(src);
    } else {
      bgMusic.playTest(item.uri);
    }
    setTimeout(() => { bgMusic.stopTest(); setPlayingId(null); }, 10000);
  }, [playingId, bgMusic]);

  const adjustVolume = useCallback(async (newVol: number) => {
    setVolume(newVol);
    const settings = await getUserSettings();
    if (settings) {
      await saveUserSettings({ ...settings, musicVolume: newVol } as any);
    }
  }, []);

  const handleImport = useCallback(async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['audio/mpeg', 'audio/mp3', 'audio/*'],
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.[0]) return;

      const file = result.assets[0];
      const destDir = (FileSystem.documentDirectory ?? '') + 'music/';
      await FileSystem.makeDirectoryAsync(destDir, { intermediates: true });

      const destPath = destDir + (file.name || 'imported.mp3');
      await FileSystem.copyAsync({ from: file.uri, to: destPath });

      const item: UserMusicItem = {
        id: 'user_' + Date.now(),
        name: file.name || '导入音乐',
        uri: destPath,
        builtin: false,
      };
      await addUserMusic(item);
      await loadList();
      Alert.alert('导入成功', `已添加：${item.name}`);
    } catch (e) {
      Alert.alert('导入失败', e instanceof Error ? e.message : '未知错误');
    }
  }, [loadList]);

  const handleDelete = useCallback(async (item: UserMusicItem) => {
    Alert.alert('删除音乐', `确定删除「${item.name}」？`, [
      { text: '取消', style: 'cancel' },
      {
        text: '删除', style: 'destructive',
        onPress: async () => {
          await removeUserMusic(item.id);
          await loadList();
        },
      },
    ]);
  }, [loadList]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>音乐库</Text>
        <Text style={styles.subtitle}>选择背景音乐或导入本地 mp3 文件。</Text>

        <View style={styles.volumeRow}>
          <Text style={styles.volLabel}>背景音量：{Math.round(volume * 100)}%</Text>
          <View style={styles.volTrack}>
            <Pressable
              style={[styles.volFill, { width: `${volume * 100}%` }]}
              onPress={() => adjustVolume(volume >= 1 ? 0.05 : Math.round((volume + 0.05) * 100) / 100)}
            />
          </View>
        </View>

        {musicList.map((item) => (
          <View key={item.id} style={styles.musicItem}>
            <View style={styles.musicInfo}>
              <Text style={styles.musicName}>{item.name}</Text>
              <Text style={styles.musicTag}>{item.builtin ? '内置' : '导入'}</Text>
            </View>
            <View style={styles.musicActions}>
              <Pressable onPress={() => handleTest(item)} style={styles.testBtn}>
                <Text style={styles.testBtnText}>
                  {playingId === item.id ? '停止' : '试听'}
                </Text>
              </Pressable>
              {!item.builtin ? (
                <Pressable onPress={() => handleDelete(item)}>
                  <Text style={styles.delBtn}>删除</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        ))}

        <Pressable onPress={handleImport} style={styles.importBtn}>
          <Text style={styles.importBtnText}>导入本地音乐</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  container: { gap: spacing.md, padding: spacing.lg, paddingBottom: spacing.xxl },
  title: { ...typography.hero },
  subtitle: { ...typography.subtitle, marginBottom: 2 },
  volumeRow: { backgroundColor: colors.surface, borderRadius: radius.lg, ...shadows.card, padding: spacing.lg, gap: spacing.sm },
  volLabel: { fontSize: 14, fontWeight: '600', color: colors.text },
  volTrack: { height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' },
  volFill: { height: 8, backgroundColor: colors.accent, borderRadius: 4 },
  musicItem: { backgroundColor: colors.surface, borderRadius: radius.lg, ...shadows.card, padding: spacing.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  musicInfo: { flex: 1, gap: 4 },
  musicName: { fontSize: 15, fontWeight: '600', color: colors.text },
  musicTag: { fontSize: 11, color: colors.textMuted },
  musicActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  testBtn: { backgroundColor: colors.primarySoft, borderRadius: radius.sm, paddingHorizontal: 14, paddingVertical: 8 },
  testBtnText: { fontSize: 13, fontWeight: '600', color: colors.primary },
  delBtn: { fontSize: 13, color: colors.danger, paddingHorizontal: 8 },
  importBtn: { backgroundColor: colors.accent, borderRadius: radius.sm, paddingVertical: 14, alignItems: 'center' },
  importBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});
