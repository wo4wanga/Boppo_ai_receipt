import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SectionCard } from '../components/SectionCard';
import { MetricPill } from '../components/MetricPill';
import { getCategoryTotals, getSavedVocabularyItems, getUnconsumedItemCount, toCurrency } from '../utils';

export function HomeScreen({ navigation, receipts, shoppingItems, aiSettings }) {
  const totalSpending = receipts.reduce((sum, receipt) => sum + receipt.totalAmount, 0);
  const unconsumedCount = getUnconsumedItemCount(receipts);
  const savedVocabulary = getSavedVocabularyItems(receipts);
  const topCategories = getCategoryTotals(receipts).slice(0, 3);
  const pendingShoppingItems = shoppingItems.filter((item) => !item.isCompleted).length;
  const isAiConfigured = Boolean(aiSettings.baseUrl && aiSettings.apiKey && aiSettings.model);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Receipt Note</Text>
        <Text style={styles.headline}>把超市小票变成可回看的生活账本。</Text>
        <Text style={styles.subhead}>
          记录购物、翻译单词、整理清单，再回看每月消费都放在一个流程里。
        </Text>
      </View>

      <View style={styles.metricsRow}>
        <MetricPill label="累计小票" value={`${receipts.length}`} />
        <MetricPill label="总消费" value={toCurrency(totalSpending)} />
        <MetricPill label="未消耗商品" value={`${unconsumedCount}`} />
      </View>

      <SectionCard
        eyebrow="Quick Capture"
        title="录入新小票"
        description="继续拍照保存小票，并在需要时手动修正商品、翻译和分类。"
        actionLabel="新增小票"
        onPress={() => navigation.navigate('AddReceipt')}
      />

      <SectionCard
        eyebrow="AI Ready"
        title={isAiConfigured ? '模型识别已配置' : '先配置模型识别'}
        description={
          isAiConfigured
            ? `当前接口：${aiSettings.baseUrl} · 模型：${aiSettings.model}`
            : '先在设置页填入 Base URL、API Key 和模型名，新增小票时就会自动尝试识别。'
        }
        actionLabel="打开设置"
        onPress={() => navigation.navigate('Settings')}
        tone="clay"
      />

      <View style={styles.shortcutRow}>
        <ShortcutButton label="历史记录" description="搜索和筛选" onPress={() => navigation.navigate('History')} />
        <ShortcutButton label="词汇本" description={`${savedVocabulary.length} 个词`} onPress={() => navigation.navigate('Vocabulary')} />
        <ShortcutButton label="购物清单" description={`${pendingShoppingItems} 项待买`} onPress={() => navigation.navigate('ShoppingList')} />
      </View>

      <SectionCard
        eyebrow="Category"
        title="分类消费"
        description="先用规则分类，把食品、饮料和日用品消费分开看。"
        tone="clay"
      >
        <View style={styles.categoryList}>
          {topCategories.length === 0 ? (
            <Text style={styles.emptyText}>先新增一张小票，分类统计就会出现。</Text>
          ) : (
            topCategories.map((entry) => (
              <View key={entry.category} style={styles.categoryRow}>
                <Text style={styles.categoryName}>{entry.category}</Text>
                <Text style={styles.categoryAmount}>{toCurrency(entry.amount)}</Text>
              </View>
            ))
          )}
        </View>
      </SectionCard>
    </ScrollView>
  );
}

function ShortcutButton({ label, description, onPress }) {
  return (
    <Pressable style={styles.shortcutCard} onPress={onPress}>
      <Text style={styles.shortcutTitle}>{label}</Text>
      <Text style={styles.shortcutText}>{description}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f7f1e8',
  },
  content: {
    padding: 20,
    gap: 18,
  },
  hero: {
    paddingTop: 12,
    gap: 12,
  },
  kicker: {
    color: '#8f5b35',
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.1,
  },
  headline: {
    color: '#22150d',
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
  },
  subhead: {
    color: '#5f4839',
    fontSize: 16,
    lineHeight: 24,
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  shortcutRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  shortcutCard: {
    flexGrow: 1,
    minWidth: 100,
    backgroundColor: '#fff9f0',
    borderRadius: 24,
    padding: 16,
    gap: 6,
  },
  shortcutTitle: {
    color: '#24170f',
    fontSize: 18,
    fontWeight: '700',
  },
  shortcutText: {
    color: '#6c5547',
    fontSize: 13,
    lineHeight: 18,
  },
  categoryList: {
    gap: 10,
    marginTop: 6,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  categoryName: {
    color: '#24170f',
    fontSize: 15,
    fontWeight: '700',
  },
  categoryAmount: {
    color: '#8f5b35',
    fontSize: 15,
    fontWeight: '800',
  },
  emptyText: {
    color: '#6e5849',
    fontSize: 15,
    lineHeight: 22,
  },
});