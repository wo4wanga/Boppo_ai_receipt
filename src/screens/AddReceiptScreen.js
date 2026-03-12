import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { CATEGORY_OPTIONS, buildReceiptFromDraft, classifyItem, createDemoReceiptDraft, createReceiptDraftFromParsedData, getReceiptTotal, toCurrency } from '../utils';
import { parseReceiptImageWithOpenAI } from '../services/openaiReceiptParser';

export function AddReceiptScreen({ navigation, onSave, aiSettings, colors }) {
  const [draft, setDraft] = useState(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parseSource, setParseSource] = useState('demo');
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [lastError, setLastError] = useState('');
  const totalAmount = useMemo(() => getReceiptTotal(draft?.items || []), [draft]);

  const parseWithService = async (asset) => {
    setIsParsing(true);
    setLastError('');
    try {
      const parsedReceipt = await parseReceiptImageWithOpenAI(asset, aiSettings);
      setSelectedAsset(asset);
      setDraft(createReceiptDraftFromParsedData(parsedReceipt));
      setParseSource('smart');
    } catch (error) {
      const message = error?.message || '未知错误';
      setSelectedAsset(asset);
      setDraft(createDemoReceiptDraft(asset.uri));
      setParseSource('demo');
      setLastError(message);
      Alert.alert('识别失败', message);
    } finally {
      setIsParsing(false);
    }
  };

  const requestAndLaunch = async (mode) => {
    const permission = mode === 'camera' ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('需要权限', '请允许访问相机或相册后再继续。');
      return;
    }

    const result = mode === 'camera'
      ? await ImagePicker.launchCameraAsync({ quality: 0.8, allowsEditing: true, base64: true })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.8, allowsEditing: true, base64: true });

    if (result.canceled) return;

    const asset = result.assets[0];
    setSelectedAsset(asset);

    if (aiSettings?.enableAiParsing && aiSettings?.model) {
      await parseWithService(asset);
      return;
    }

    setDraft(createDemoReceiptDraft(asset.uri));
    setParseSource('demo');
    setLastError('');
  };

  const updateDraftField = (key, value) => {
    setDraft((current) => ({ ...(current || {}), imageUri: current?.imageUri, purchaseDate: current?.purchaseDate || new Date().toISOString().slice(0, 10), storeName: current?.storeName || '', items: current?.items || [], [key]: value }));
  };

  const updateItem = (itemId, key, value) => {
    setDraft((current) => ({
      ...current,
      items: current.items.map((item) => {
        if (item.id !== itemId) return item;
        const nextItem = { ...item, [key]: value };
        if (key === 'nameJa' && !item.category) nextItem.category = classifyItem(value);
        return nextItem;
      }),
    }));
  };

  const rotateCategory = (itemId) => {
    setDraft((current) => ({
      ...current,
      items: current.items.map((item) => {
        if (item.id !== itemId) return item;
        const currentIndex = CATEGORY_OPTIONS.indexOf(item.category || '其他');
        const nextCategory = CATEGORY_OPTIONS[(currentIndex + 1) % CATEGORY_OPTIONS.length];
        return { ...item, category: nextCategory };
      }),
    }));
  };

  const addBlankItem = () => {
    setDraft((current) => ({
      ...current,
      items: [...(current?.items || []), { id: `draft-${Date.now()}`, nameJa: '', nameZh: '', nameEn: '', unitPrice: 0, category: '其他', isConsumed: false, isVocabularySaved: false }],
    }));
  };

  const retryParsing = async () => {
    if (!selectedAsset) return;
    await parseWithService(selectedAsset);
  };

  const handleSave = async () => {
    if (!draft?.imageUri) {
      Alert.alert('先选一张小票', '请先拍照或从相册选择小票图片。');
      return;
    }
    const receipt = buildReceiptFromDraft(draft);
    await onSave(receipt);
    navigation.navigate('ReceiptDetail', { receiptId: receipt.id });
  };

  return (
    <ScrollView style={[styles.screen, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={[styles.title, { color: colors.text }]}>录入小票</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>拍一张超市小票，系统会先帮你整理商品和金额，你再做最后确认。</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface }]}> 
        <View style={styles.actionRow}>
          <Pressable style={[styles.secondaryButton, { backgroundColor: colors.text }]} onPress={() => requestAndLaunch('camera')}><Text style={[styles.secondaryButtonText, { color: colors.background }]}>拍照</Text></Pressable>
          <Pressable style={[styles.secondaryButton, { backgroundColor: colors.surfaceAlt }]} onPress={() => requestAndLaunch('library')}><Text style={[styles.secondaryButtonText, { color: colors.text }]}>从相册选择</Text></Pressable>
        </View>
        {isParsing ? (
          <View style={[styles.loadingBox, { backgroundColor: colors.background }]}> 
            <ActivityIndicator size="large" color={colors.accent} />
            <Text style={[styles.loadingTitle, { color: colors.text }]}>正在整理小票</Text>
            <Text style={[styles.loadingText, { color: colors.textMuted }]}>请稍等，商品和金额会自动填进下面的表单里。</Text>
          </View>
        ) : null}
        {draft?.imageUri ? <Image source={{ uri: draft.imageUri }} style={styles.previewImage} /> : null}
      </View>

      <View style={[styles.card, { backgroundColor: colors.surfaceAlt }]}> 
        <View style={styles.statusRow}>
          <Text style={[styles.statusText, { color: colors.accent }]}>{parseSource === 'smart' ? '当前使用自动整理结果' : '当前使用手动草稿'}</Text>
          <Pressable style={[styles.retryButton, { backgroundColor: colors.text }]} onPress={retryParsing}><Text style={[styles.retryButtonText, { color: colors.background }]}>重新整理</Text></Pressable>
        </View>
        {lastError ? <Text style={[styles.errorText, { color: colors.danger }]}>失败原因：{lastError}</Text> : null}
        <TextInput value={draft?.storeName || ''} onChangeText={(value) => updateDraftField('storeName', value)} placeholder="商店名" placeholderTextColor={colors.textMuted} style={[styles.input, { backgroundColor: colors.surface, color: colors.text }]} />
        <TextInput value={draft?.purchaseDate || ''} onChangeText={(value) => updateDraftField('purchaseDate', value)} placeholder="购买日期 2026-03-11" placeholderTextColor={colors.textMuted} style={[styles.input, { backgroundColor: colors.surface, color: colors.text }]} />
        <View style={styles.itemList}>
          {(draft?.items || []).map((item, index) => (
            <View key={item.id} style={[styles.itemCard, { backgroundColor: colors.surface }]}> 
              <View style={styles.itemHeader}>
                <Text style={[styles.itemCardTitle, { color: colors.text }]}>商品 {index + 1}</Text>
                <Pressable style={[styles.categoryChip, { backgroundColor: colors.accentSoft }]} onPress={() => rotateCategory(item.id)}><Text style={[styles.categoryChipText, { color: colors.accent }]}>{item.category || '其他'}</Text></Pressable>
              </View>
              <TextInput value={item.nameJa} onChangeText={(value) => updateItem(item.id, 'nameJa', value)} placeholder="日文名" placeholderTextColor={colors.textMuted} style={[styles.input, { backgroundColor: colors.background, color: colors.text }]} />
              <TextInput value={item.nameZh} onChangeText={(value) => updateItem(item.id, 'nameZh', value)} placeholder="中文名" placeholderTextColor={colors.textMuted} style={[styles.input, { backgroundColor: colors.background, color: colors.text }]} />
              <TextInput value={item.nameEn} onChangeText={(value) => updateItem(item.id, 'nameEn', value)} placeholder="英文名" placeholderTextColor={colors.textMuted} style={[styles.input, { backgroundColor: colors.background, color: colors.text }]} />
              <TextInput value={`${item.unitPrice}`} onChangeText={(value) => updateItem(item.id, 'unitPrice', value.replace(/[^0-9]/g, ''))} placeholder="价格" placeholderTextColor={colors.textMuted} keyboardType="numeric" style={[styles.input, { backgroundColor: colors.background, color: colors.text }]} />
            </View>
          ))}
        </View>
        <Pressable style={styles.ghostButton} onPress={addBlankItem}><Text style={[styles.ghostButtonText, { color: colors.accent }]}>添加商品</Text></Pressable>
        <View style={styles.totalRow}>
          <Text style={[styles.totalLabel, { color: colors.textMuted }]}>合计</Text>
          <Text style={[styles.totalValue, { color: colors.text }]}>{toCurrency(totalAmount)}</Text>
        </View>
        <Pressable style={[styles.primaryButton, { backgroundColor: colors.accent }]} onPress={handleSave}><Text style={[styles.primaryButtonText, { color: colors.background }]}>保存这张小票</Text></Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 18 },
  hero: { gap: 10, paddingTop: 10 },
  title: { fontSize: 30, fontWeight: '800' },
  subtitle: { fontSize: 16, lineHeight: 23 },
  card: { borderRadius: 28, padding: 18, gap: 12 },
  actionRow: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  secondaryButton: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 12 },
  secondaryButtonText: { fontSize: 14, fontWeight: '700' },
  loadingBox: { borderRadius: 20, padding: 18, alignItems: 'center', gap: 8 },
  loadingTitle: { fontSize: 16, fontWeight: '700' },
  loadingText: { fontSize: 13, lineHeight: 20, textAlign: 'center' },
  previewImage: { width: '100%', height: 260, borderRadius: 24, backgroundColor: '#ddd' },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  statusText: { fontSize: 13, fontWeight: '700' },
  retryButton: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  retryButtonText: { fontSize: 12, fontWeight: '700' },
  errorText: { fontSize: 13, lineHeight: 19, fontWeight: '700' },
  input: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  itemList: { gap: 12 },
  itemCard: { gap: 8, borderRadius: 18, padding: 12 },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemCardTitle: { fontWeight: '700', fontSize: 13 },
  categoryChip: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  categoryChipText: { fontSize: 12, fontWeight: '700' },
  ghostButton: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 8 },
  ghostButtonText: { fontSize: 14, fontWeight: '700' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  totalLabel: { fontSize: 15, fontWeight: '700' },
  totalValue: { fontSize: 24, fontWeight: '800' },
  primaryButton: { marginTop: 4, borderRadius: 18, alignItems: 'center', paddingVertical: 15 },
  primaryButtonText: { fontSize: 15, fontWeight: '800' },
});