import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { matchesPurchasedItem } from '../utils';

export function ShoppingListScreen({ shoppingItems, purchasedNames, onAddItem, onToggleItem, onRemoveItem, colors }) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const pendingCount = useMemo(() => shoppingItems.filter((item) => !item.isCompleted).length, [shoppingItems]);

  const handleAdd = async () => {
    if (!name.trim()) return;
    await onAddItem(name.trim(), quantity.trim() || '1');
    setName('');
    setQuantity('1');
  };

  return (
    <ScrollView style={[styles.screen, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>购物清单</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>先把想买的东西列出来，再和历史小票对照，看看哪些已经买过、哪些还缺着。</Text>

      <View style={[styles.inputCard, { backgroundColor: colors.surface }]}> 
        <TextInput value={name} onChangeText={setName} placeholder="想买什么" placeholderTextColor={colors.textMuted} style={[styles.input, { backgroundColor: colors.background, color: colors.text }]} />
        <TextInput value={quantity} onChangeText={setQuantity} placeholder="数量" placeholderTextColor={colors.textMuted} style={[styles.inputSmall, { backgroundColor: colors.background, color: colors.text }]} />
        <Pressable style={[styles.addButton, { backgroundColor: colors.text }]} onPress={handleAdd}>
          <Text style={[styles.addButtonText, { color: colors.background }]}>加入清单</Text>
        </Pressable>
      </View>

      <View style={[styles.summaryCard, { backgroundColor: colors.surfaceAlt }]}> 
        <Text style={[styles.summaryTitle, { color: colors.text }]}>待购买 {pendingCount} 项</Text>
        <Text style={[styles.summaryText, { color: colors.textMuted }]}>如果商品名和历史记录中的日文或中文相近，你会看到“已买过”的提示。</Text>
      </View>

      <View style={styles.list}>
        {shoppingItems.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.surface }]}> 
            <Text style={[styles.emptyTitle, { color: colors.text }]}>清单还是空的</Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>先加几样想买的商品，之后就能和小票记录对照。</Text>
          </View>
        ) : (
          shoppingItems.map((item) => {
            const boughtBefore = matchesPurchasedItem(item, purchasedNames);
            return (
              <View key={item.id} style={[styles.itemCard, { backgroundColor: colors.surface }]}> 
                <Pressable style={styles.itemMain} onPress={() => onToggleItem(item.id)}>
                  <View style={styles.itemTextWrap}>
                    <Text style={[styles.itemName, { color: item.isCompleted ? colors.textMuted : colors.text }, item.isCompleted ? styles.itemNameDone : null]}>{item.name}</Text>
                    <Text style={[styles.itemMeta, { color: colors.textMuted }]}>数量 {item.quantity}</Text>
                  </View>
                  <Text style={[styles.statusText, { color: colors.accent }]}>{item.isCompleted ? '已完成' : '待购买'}</Text>
                </Pressable>
                <View style={styles.itemFooter}>
                  {boughtBefore ? (
                    <View style={[styles.matchBadge, { backgroundColor: colors.accentSoft }]}> 
                      <Text style={[styles.matchBadgeText, { color: colors.accent }]}>已买过</Text>
                    </View>
                  ) : <View />}
                  <Pressable onPress={() => onRemoveItem(item.id)}>
                    <Text style={[styles.deleteText, { color: colors.danger }]}>删除</Text>
                  </Pressable>
                </View>
              </View>
            );
          })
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
  inputCard: { borderRadius: 24, padding: 16, gap: 10 },
  input: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  inputSmall: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, width: 100 },
  addButton: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 12 },
  addButtonText: { fontWeight: '700' },
  summaryCard: { borderRadius: 24, padding: 18, gap: 6 },
  summaryTitle: { fontSize: 18, fontWeight: '700' },
  summaryText: { fontSize: 15, lineHeight: 22 },
  list: { gap: 12 },
  emptyCard: { borderRadius: 28, padding: 22, gap: 8 },
  emptyTitle: { fontSize: 20, fontWeight: '700' },
  emptyText: { fontSize: 15, lineHeight: 22 },
  itemCard: { borderRadius: 24, padding: 16, gap: 10 },
  itemMain: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  itemTextWrap: { flex: 1, gap: 4 },
  itemName: { fontSize: 18, fontWeight: '700' },
  itemNameDone: { textDecorationLine: 'line-through' },
  itemMeta: { fontSize: 13 },
  statusText: { fontWeight: '700' },
  itemFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  matchBadge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  matchBadgeText: { fontSize: 12, fontWeight: '700' },
  deleteText: { fontWeight: '700' },
});