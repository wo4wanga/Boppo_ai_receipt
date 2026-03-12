import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export function VocabularyScreen({ navigation, items, colors }) {
  return (
    <ScrollView style={[styles.screen, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>词汇本</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>把你在小票里反复见到的商品整理成一份轻量词汇表，方便回头记词和认商品。</Text>
      <View style={styles.list}>
        {items.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.surface }]}> 
            <Text style={[styles.emptyTitle, { color: colors.text }]}>还没有收藏的词</Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>在小票详情里点“加入词汇本”后，这里就会自动积累。</Text>
          </View>
        ) : (
          items.map((item) => (
            <Pressable
              key={`${item.receiptId}-${item.id}`}
              style={[styles.card, { backgroundColor: colors.surface }]}
              onPress={() => navigation.navigate('ReceiptDetail', { receiptId: item.receiptId })}
            >
              <View style={styles.cardHeader}>
                <Text style={[styles.wordJa, { color: colors.text }]}>{item.nameJa}</Text>
                <View style={[styles.categoryBadge, { backgroundColor: colors.accentSoft }]}> 
                  <Text style={[styles.categoryBadgeText, { color: colors.accent }]}>{item.category || '其他'}</Text>
                </View>
              </View>
              <Text style={[styles.wordZh, { color: colors.textMuted }]}>{item.nameZh || '未填写中文'}</Text>
              <Text style={[styles.wordEn, { color: colors.textMuted }]}>{item.nameEn || 'No English translation'}</Text>
              <Text style={[styles.meta, { color: colors.textMuted }]}>{item.purchaseDate} · {item.storeName || '未命名商店'}</Text>
            </Pressable>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 18 },
  title: { fontSize: 30, fontWeight: '800' },
  subtitle: { fontSize: 16, lineHeight: 23 },
  list: { gap: 12 },
  emptyCard: { borderRadius: 28, padding: 22, gap: 8 },
  emptyTitle: { fontSize: 20, fontWeight: '700' },
  emptyText: { fontSize: 15, lineHeight: 22 },
  card: { borderRadius: 24, padding: 16, gap: 6 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  wordJa: { fontSize: 20, fontWeight: '800' },
  wordZh: { fontSize: 14, fontWeight: '700' },
  wordEn: { fontSize: 13 },
  meta: { fontSize: 13, marginTop: 2 },
  categoryBadge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  categoryBadgeText: { fontSize: 12, fontWeight: '700' },
});