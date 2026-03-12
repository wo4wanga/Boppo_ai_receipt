import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { themeOptions, themePalettes } from '../theme/palettes';

export function ThemeSettingsScreen({ currentThemeId, onSaveTheme, colors }) {
  return (
    <ScrollView style={[styles.screen, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>主题设置</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>挑一个你更喜欢的视觉风格。切换后会立即应用到全局界面。</Text>
      {themeOptions.map((option) => {
        const palette = themePalettes[option.id].colors;
        const active = option.id === currentThemeId;
        return (
          <Pressable key={option.id} onPress={() => onSaveTheme({ themeId: option.id })} style={[styles.card, { backgroundColor: colors.surface, borderColor: active ? colors.accent : colors.border }]}> 
            <View style={styles.row}>
              <Text style={[styles.name, { color: colors.text }]}>{option.name}</Text>
              <Text style={[styles.status, { color: active ? colors.accent : colors.textMuted }]}>{active ? '当前使用中' : '点击切换'}</Text>
            </View>
            <View style={styles.swatches}>
              <View style={[styles.swatch, { backgroundColor: palette.background }]} />
              <View style={[styles.swatch, { backgroundColor: palette.surface }]} />
              <View style={[styles.swatch, { backgroundColor: palette.surfaceAlt }]} />
              <View style={[styles.swatch, { backgroundColor: palette.accent }]} />
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 16 },
  title: { fontSize: 30, fontWeight: '800' },
  subtitle: { fontSize: 16, lineHeight: 23 },
  card: { borderRadius: 24, padding: 16, gap: 12, borderWidth: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  name: { fontSize: 18, fontWeight: '700' },
  status: { fontSize: 13, fontWeight: '700' },
  swatches: { flexDirection: 'row', gap: 10 },
  swatch: { width: 48, height: 48, borderRadius: 16 },
});