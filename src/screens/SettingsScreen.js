import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

export function SettingsScreen({ aiSettings, onSave, colors }) {
  const [form, setForm] = useState(aiSettings);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setForm(aiSettings);
  }, [aiSettings]);

  const updateField = (key, value) => {
    setIsSaved(false);
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSave = async () => {
    await onSave(form);
    setIsSaved(true);
  };

  return (
    <ScrollView style={[styles.screen, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>识别服务</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>小票拍照后会自动整理内容，并补充商品翻译。这里可以调整当前使用的识别模型。</Text>

      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>当前连接</Text>
        <Text style={[styles.fixedText, { color: colors.textMuted }]}>服务地址已固定</Text>
        <Text style={[styles.fixedText, { color: colors.textMuted }]}>测试密钥已内置</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>模型</Text>
        <TextInput
          value={form.model}
          onChangeText={(value) => updateField('model', value)}
          placeholder="主模型，例如 gpt-5.2"
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { backgroundColor: colors.background, color: colors.text }]}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TextInput
          value={form.translationModel}
          onChangeText={(value) => updateField('translationModel', value)}
          placeholder="翻译模型，例如 gpt-5.2"
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { backgroundColor: colors.background, color: colors.text }]}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>功能开关</Text>
        <ToggleRow
          title="自动整理小票"
          description="拍照后自动提取日期、商品、金额和总计。"
          value={form.enableAiParsing}
          onValueChange={(value) => updateField('enableAiParsing', value)}
          colors={colors}
        />
        <ToggleRow
          title="自动补充翻译"
          description="为商品补充中文和英文，方便记账和学习。"
          value={form.enableAiTranslation}
          onValueChange={(value) => updateField('enableAiTranslation', value)}
          colors={colors}
        />
      </View>

      <Pressable style={[styles.saveButton, { backgroundColor: colors.text }]} onPress={handleSave}>
        <Text style={[styles.saveButtonText, { color: colors.background }]}>保存设置</Text>
      </Pressable>
      {isSaved ? <Text style={[styles.savedText, { color: colors.accent }]}>设置已保存，下次识别会自动生效。</Text> : null}
    </ScrollView>
  );
}

function ToggleRow({ title, description, value, onValueChange, colors }) {
  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleTextWrap}>
        <Text style={[styles.toggleTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.toggleDescription, { color: colors.textMuted }]}>{description}</Text>
      </View>
      <Switch value={value} onValueChange={onValueChange} trackColor={{ false: colors.border, true: colors.accent }} thumbColor={colors.surface} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 18 },
  title: { fontSize: 30, fontWeight: '800' },
  subtitle: { fontSize: 16, lineHeight: 23 },
  card: { borderRadius: 24, padding: 16, gap: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  fixedText: { fontSize: 14, lineHeight: 20, fontWeight: '700' },
  input: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 16 },
  toggleTextWrap: { flex: 1, gap: 4 },
  toggleTitle: { fontSize: 15, fontWeight: '700' },
  toggleDescription: { fontSize: 13, lineHeight: 19 },
  saveButton: { borderRadius: 18, alignItems: 'center', paddingVertical: 15 },
  saveButtonText: { fontSize: 15, fontWeight: '800' },
  savedText: { fontSize: 14, fontWeight: '700' },
});