import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MetricPill } from '../components/MetricPill';
import { getCategoryTotals, getUnconsumedItemCount, toCurrency } from '../utils';

export function DashboardScreen({ navigation, receipts, shoppingItems, colors }) {
  const totalSpending = receipts.reduce((sum, receipt) => sum + receipt.totalAmount, 0);
  const unconsumedCount = getUnconsumedItemCount(receipts);
  const topCategories = getCategoryTotals(receipts).slice(0, 4);
  const pendingShoppingItems = shoppingItems.filter((item) => !item.isCompleted).length;

  return (
    <ScrollView style={[styles.screen, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={[styles.kicker, { color: colors.accent }]}>波泡泡</Text>
        <Text style={[styles.headline, { color: colors.text }]}>记录</Text>
      </View>

      <View style={styles.metricsRow}>
        <MetricPill label="小票数量" value={`${receipts.length}`} colors={colors} />
        <MetricPill label="累计消费" value={toCurrency(totalSpending)} colors={colors} />
        <MetricPill label="未消耗" value={`${unconsumedCount}`} colors={colors} />
      </View>

      <View style={styles.shortcutGrid}>
        <ShortcutCard label="历史记录" description="查看全部购物小票" colors={colors} onPress={() => navigation.navigate('History')} />
        <ShortcutCard label="购物清单" description={`${pendingShoppingItems} 项待购买`} colors={colors} onPress={() => navigation.navigate('ShoppingList')} />
        <ShortcutCard label="分类消费" description="按分类查看花费" colors={colors} onPress={() => navigation.navigate('CategoryStats')} />
      </View>

      <View style={[styles.sectionCard, { backgroundColor: colors.surfaceAlt }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>最近分类消费</Text>
        {topCategories.length === 0 ? (
          <Text style={[styles.sectionText, { color: colors.textMuted }]}>还没有小票记录，录入后这里会自动整理分类消费。</Text>
        ) : (
          topCategories.map((entry) => (
            <View key={entry.category} style={[styles.categoryRow, { backgroundColor: colors.surface }]}>
              <Text style={[styles.categoryName, { color: colors.text }]}>{entry.category}</Text>
              <Text style={[styles.categoryAmount, { color: colors.accent }]}>{toCurrency(entry.amount)}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

function ShortcutCard({ label, description, colors, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.shortcutCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.shortcutTitle, { color: colors.text }]}>{label}</Text>
      <Text style={[styles.shortcutText, { color: colors.textMuted }]}>{description}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 18 },
  hero: { paddingTop: 10, gap: 6 },
  kicker: { fontSize: 14, fontWeight: '700', letterSpacing: 1 },
  headline: { fontSize: 34, lineHeight: 40, fontWeight: '800' },
  metricsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  shortcutGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  shortcutCard: { minWidth: 100, flexGrow: 1, borderRadius: 24, padding: 16, gap: 6, borderWidth: 1 },
  shortcutTitle: { fontSize: 18, fontWeight: '700' },
  shortcutText: { fontSize: 13, lineHeight: 18 },
  sectionCard: { borderRadius: 28, padding: 18, gap: 12 },
  sectionTitle: { fontSize: 20, fontWeight: '800' },
  sectionText: { fontSize: 15, lineHeight: 22 },
  categoryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderRadius: 18 },
  categoryName: { fontSize: 15, fontWeight: '700' },
  categoryAmount: { fontSize: 15, fontWeight: '800' },
});