import { useMemo } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { toCurrency } from '../utils';

export function ReceiptDetailScreen({ receipt, onToggleConsumed, onToggleVocabularySaved, colors }) {
  const unconsumedCount = useMemo(
    () => receipt.items.filter((item) => !item.isConsumed).length,
    [receipt.items]
  );

  return (
    <ScrollView style={[styles.screen, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Image source={{ uri: receipt.imageUri }} style={styles.heroImage} />

      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.date, { color: colors.textMuted }]}>{receipt.purchaseDate}</Text>
          <Text style={[styles.store, { color: colors.text }]}>{receipt.storeName || '未命名商店'}</Text>
        </View>
        <Text style={[styles.amount, { color: colors.accent }]}>{toCurrency(receipt.totalAmount)}</Text>
      </View>

      <View style={[styles.summaryCard, { backgroundColor: colors.surfaceAlt }]}> 
        <Text style={[styles.summaryTitle, { color: colors.text }]}>本次购物</Text>
        <Text style={[styles.summaryText, { color: colors.textMuted }]}>{receipt.items.length} 件商品，未消耗 {unconsumedCount} 件。</Text>
      </View>

      <View style={styles.itemsList}>
        {receipt.items.map((item) => (
          <View key={item.id} style={[styles.itemRow, { backgroundColor: colors.surface }]}> 
            <Pressable onPress={() => onToggleConsumed(item.id)} style={styles.itemMainAction}>
              <View style={styles.itemTextWrap}>
                <View style={styles.itemTitleRow}>
                  <Text style={[styles.itemName, { color: item.isConsumed ? colors.textMuted : colors.text }, item.isConsumed ? styles.itemNameConsumed : null]}>
                    {item.nameJa || '未识别商品'}
                  </Text>
                  <View style={[styles.categoryBadge, { backgroundColor: colors.accentSoft }]}> 
                    <Text style={[styles.categoryBadgeText, { color: colors.accent }]}>{item.category || '其他'}</Text>
                  </View>
                </View>
                <Text style={[styles.itemTranslation, { color: colors.textMuted }]}>{item.nameZh || '未提供中文翻译'}</Text>
                <Text style={[styles.itemTranslationSecondary, { color: colors.textMuted }]}>{item.nameEn || 'No English translation'}</Text>
                <Text style={[styles.itemSubtext, { color: colors.textMuted }]}>点击可标记为{item.isConsumed ? '未消耗' : '已消耗'}</Text>
              </View>
              <Text style={[styles.itemPrice, { color: colors.text }]}>{toCurrency(item.unitPrice)}</Text>
            </Pressable>
            <Pressable
              style={[styles.vocabButton, { borderColor: item.isVocabularySaved ? colors.text : colors.border, backgroundColor: item.isVocabularySaved ? colors.text : 'transparent' }]}
              onPress={() => onToggleVocabularySaved(item.id)}
            >
              <Text style={[styles.vocabButtonText, { color: item.isVocabularySaved ? colors.background : colors.text }]}>
                {item.isVocabularySaved ? '已加入词汇本' : '加入词汇本'}
              </Text>
            </Pressable>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 18 },
  heroImage: { width: '100%', height: 320, borderRadius: 28, backgroundColor: '#ddd' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  date: { fontSize: 13, fontWeight: '700' },
  store: { fontSize: 28, fontWeight: '800', marginTop: 4 },
  amount: { fontSize: 24, fontWeight: '800' },
  summaryCard: { borderRadius: 24, padding: 18, gap: 6 },
  summaryTitle: { fontSize: 18, fontWeight: '700' },
  summaryText: { fontSize: 15, lineHeight: 22 },
  itemsList: { gap: 12 },
  itemRow: { gap: 10, padding: 16, borderRadius: 20 },
  itemMainAction: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  itemTextWrap: { flex: 1, gap: 4 },
  itemTitleRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  itemName: { fontSize: 18, fontWeight: '800' },
  itemNameConsumed: { textDecorationLine: 'line-through' },
  categoryBadge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  categoryBadgeText: { fontSize: 12, fontWeight: '700' },
  itemTranslation: { fontSize: 13, fontWeight: '600' },
  itemTranslationSecondary: { fontSize: 12 },
  itemSubtext: { fontSize: 12 },
  itemPrice: { fontSize: 15, fontWeight: '800' },
  vocabButton: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  vocabButtonText: { fontWeight: '700', fontSize: 13 },
});