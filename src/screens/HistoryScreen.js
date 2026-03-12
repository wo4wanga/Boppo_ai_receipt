import { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { toCurrency } from '../utils';

export function HistoryScreen({ navigation, receipts, colors }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const filteredReceipts = useMemo(() => {
    return receipts.filter((receipt) => {
      const normalizedQuery = query.trim().toLowerCase();
      const matchesQuery = !normalizedQuery || [
        receipt.storeName,
        receipt.purchaseDate,
        ...receipt.items.flatMap((item) => [item.nameJa, item.nameZh, item.nameEn]),
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalizedQuery));

      const hasUnconsumed = receipt.items.some((item) => !item.isConsumed);
      const hasSavedVocabulary = receipt.items.some((item) => item.isVocabularySaved);

      const matchesFilter =
        filter === 'all' ||
        (filter === 'active' && hasUnconsumed) ||
        (filter === 'vocabulary' && hasSavedVocabulary);

      return matchesQuery && matchesFilter;
    });
  }, [filter, query, receipts]);

  return (
    <ScrollView style={[styles.screen, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>历史记录</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>按时间回看每次购物的金额、商品和小票图片，也能顺手筛选还没消耗完的内容。</Text>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="搜索商店、日期或商品名"
        placeholderTextColor={colors.textMuted}
        style={[styles.searchInput, { backgroundColor: colors.surface, color: colors.text }]}
      />

      <View style={styles.filterRow}>
        <FilterPill label="全部" active={filter === 'all'} onPress={() => setFilter('all')} colors={colors} />
        <FilterPill label="未消耗" active={filter === 'active'} onPress={() => setFilter('active')} colors={colors} />
        <FilterPill label="已存词汇" active={filter === 'vocabulary'} onPress={() => setFilter('vocabulary')} colors={colors} />
      </View>

      <View style={styles.list}>
        {filteredReceipts.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: colors.surface }]}> 
            <Text style={[styles.emptyTitle, { color: colors.text }]}>没有匹配的记录</Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>试试换个关键词，或者先去录入一张新的小票。</Text>
          </View>
        ) : (
          filteredReceipts.map((receipt) => {
            const unconsumedCount = receipt.items.filter((item) => !item.isConsumed).length;
            return (
              <Pressable
                key={receipt.id}
                style={[styles.card, { backgroundColor: colors.surface }]}
                onPress={() => navigation.navigate('ReceiptDetail', { receiptId: receipt.id })}
              >
                <Image source={{ uri: receipt.imageUri }} style={styles.image} />
                <View style={styles.meta}>
                  <Text style={[styles.date, { color: colors.textMuted }]}>{receipt.purchaseDate}</Text>
                  <Text style={[styles.store, { color: colors.text }]}>{receipt.storeName || '未命名商店'}</Text>
                  <Text style={[styles.caption, { color: colors.textMuted }]}>{receipt.items.length} 件商品，未消耗 {unconsumedCount} 件</Text>
                </View>
                <Text style={[styles.amount, { color: colors.accent }]}>{toCurrency(receipt.totalAmount)}</Text>
              </Pressable>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

function FilterPill({ label, active, onPress, colors }) {
  return (
    <Pressable style={[styles.filterPill, { backgroundColor: active ? colors.text : colors.surfaceAlt }]} onPress={onPress}>
      <Text style={[styles.filterLabel, { color: active ? colors.background : colors.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 18 },
  title: { fontSize: 30, fontWeight: '800' },
  subtitle: { fontSize: 16, lineHeight: 23 },
  searchInput: { borderRadius: 18, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15 },
  filterRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  filterPill: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 10 },
  filterLabel: { fontWeight: '700' },
  list: { gap: 12 },
  emptyState: { borderRadius: 28, padding: 22, gap: 8 },
  emptyTitle: { fontSize: 20, fontWeight: '700' },
  emptyText: { fontSize: 15, lineHeight: 22 },
  card: { borderRadius: 24, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  image: { width: 68, height: 68, borderRadius: 16, backgroundColor: '#ddd' },
  meta: { flex: 1, gap: 4 },
  date: { fontSize: 12, fontWeight: '700' },
  store: { fontSize: 16, fontWeight: '700' },
  caption: { fontSize: 13 },
  amount: { fontSize: 16, fontWeight: '800' },
});