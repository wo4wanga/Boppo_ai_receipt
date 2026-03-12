import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export function PersonalScreen({ navigation, colors, currentThemeName }) {
  return (
    <ScrollView style={[styles.screen, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={[styles.title, { color: colors.text }]}>我的</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>这里集中管理词汇收藏、识别服务、主题风格，以及后续会加入的个人资料。</Text>
      </View>

      <ActionCard
        title="词汇本"
        description="查看已收藏的商品词汇，顺手复习日语表达。"
        colors={colors}
        onPress={() => navigation.navigate('Vocabulary')}
      />
      <ActionCard
        title="识别服务"
        description="调整当前使用的识别与翻译模型。"
        colors={colors}
        onPress={() => navigation.navigate('ModelSettings')}
      />
      <ActionCard
        title="主题设置"
        description={`当前主题：${currentThemeName}`}
        colors={colors}
        onPress={() => navigation.navigate('ThemeSettings')}
      />

      <View style={[styles.placeholderCard, { backgroundColor: colors.surfaceAlt }]}>
        <Text style={[styles.placeholderTitle, { color: colors.text }]}>个人信息</Text>
        <Text style={[styles.placeholderText, { color: colors.textMuted }]}>后续会在这里加入昵称、头像、同步状态和偏好设置。</Text>
      </View>
    </ScrollView>
  );
}

function ActionCard({ title, description, colors, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.cardTitle, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.cardText, { color: colors.textMuted }]}>{description}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 16 },
  hero: { gap: 10, paddingTop: 10 },
  title: { fontSize: 30, fontWeight: '800' },
  subtitle: { fontSize: 16, lineHeight: 23 },
  card: { borderRadius: 24, padding: 18, gap: 6, borderWidth: 1 },
  cardTitle: { fontSize: 20, fontWeight: '700' },
  cardText: { fontSize: 15, lineHeight: 22 },
  placeholderCard: { borderRadius: 24, padding: 18, gap: 6 },
  placeholderTitle: { fontSize: 18, fontWeight: '700' },
  placeholderText: { fontSize: 15, lineHeight: 22 },
});