import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { getCategoryTotals, toCurrency } from '../utils';

export function CategoryStatsScreen({ receipts, colors }) {
  const categories = getCategoryTotals(receipts);
  const total = categories.reduce((sum, item) => sum + item.amount, 0);

  return (
    <ScrollView style={[styles.screen, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>分类消费</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>按大类回看你最近把钱花在了哪里，适合快速发现日用品、零食或饮料支出是否偏高。</Text>
      {categories.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: colors.surface }]}> 
          <Text style={[styles.emptyTitle, { color: colors.text }]}>还没有足够的数据</Text>
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>先录入几张小票，这里会自动汇总分类金额。</Text>
        </View>
      ) : (
        categories.map((entry) => {
          const percent = total ? Math.round((entry.amount / total) * 100) : 0;
          return (
            <View key={entry.category} style={[styles.card, { backgroundColor: colors.surface }]}> 
              <View style={styles.row}>
                <Text style={[styles.categoryName, { color: colors.text }]}>{entry.category}</Text>
                <Text style={[styles.amount, { color: colors.accent }]}>{toCurrency(entry.amount)}</Text>
              </View>
              <View style={[styles.barTrack, { backgroundColor: colors.surfaceAlt }]}> 
                <View style={[styles.barFill, { backgroundColor: colors.accent, width: `${percent}%` }]} />
              </View>
              <Text style={[styles.percent, { color: colors.textMuted }]}>{percent}%</Text>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 16 },
  title: { fontSize: 30, fontWeight: '800' },
  subtitle: { fontSize: 16, lineHeight: 23 },
  emptyCard: { borderRadius: 28, padding: 22, gap: 8 },
  emptyTitle: { fontSize: 20, fontWeight: '700' },
  emptyText: { fontSize: 15, lineHeight: 22 },
  card: { borderRadius: 24, padding: 16, gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  categoryName: { fontSize: 17, fontWeight: '700' },
  amount: { fontSize: 16, fontWeight: '800' },
  barTrack: { height: 10, borderRadius: 999, overflow: 'hidden' },
  barFill: { height: 10, borderRadius: 999 },
  percent: { fontSize: 13, fontWeight: '700' },
});