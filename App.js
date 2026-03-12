import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useReceipts } from './src/hooks/useReceipts';
import { useShoppingList } from './src/hooks/useShoppingList';
import { useAiSettings } from './src/hooks/useAiSettings';
import { useThemeSettings } from './src/hooks/useThemeSettings';
import { themePalettes } from './src/theme/palettes';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { AddReceiptScreen } from './src/screens/AddReceiptScreen';
import { PersonalScreen } from './src/screens/PersonalScreen';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { ReceiptDetailScreen } from './src/screens/ReceiptDetailScreen';
import { VocabularyScreen } from './src/screens/VocabularyScreen';
import { ShoppingListScreen } from './src/screens/ShoppingListScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { ThemeSettingsScreen } from './src/screens/ThemeSettingsScreen';
import { CategoryStatsScreen } from './src/screens/CategoryStatsScreen';
import { getPurchasedItemNames, getSavedVocabularyItems } from './src/utils';

const RootStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function getTabIcon(routeName, focused) {
  if (routeName === 'Records') {
    return focused ? 'receipt' : 'receipt-outline';
  }
  if (routeName === 'Capture') {
    return 'add';
  }
  return focused ? 'person-circle' : 'person-circle-outline';
}

function CaptureTabButton({ onPress, colors, accessibilityState }) {
  const isSelected = accessibilityState?.selected;

  return (
    <Pressable style={styles.captureButtonWrap} onPress={onPress}>
      <View style={[styles.captureButtonShadow, { backgroundColor: colors.accentSoft }]} />
      <View style={[styles.captureButton, { backgroundColor: colors.accent, borderColor: colors.background }]}>
        <Ionicons name="add" size={30} color={colors.background} />
        <Text style={[styles.captureButtonLabel, { color: isSelected ? colors.background : colors.accentSoft }]}>录入</Text>
      </View>
    </Pressable>
  );
}

export default function App() {
  const { receipts, isReady, addReceipt, updateReceipt } = useReceipts();
  const { shoppingItems, isReady: isShoppingReady, addShoppingItem, toggleShoppingItem, removeShoppingItem } = useShoppingList();
  const { aiSettings, isReady: isAiReady, updateAiSettings } = useAiSettings();
  const { themeSettings, isReady: isThemeReady, updateThemeSettings } = useThemeSettings();

  const palette = themePalettes[themeSettings.themeId] || themePalettes.sand;
  const colors = palette.colors;

  if (!isReady || !isShoppingReady || !isAiReady || !isThemeReady) {
    return (
      <SafeAreaProvider>
        <View style={[styles.loadingScreen, { backgroundColor: colors.background }]}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={[styles.loadingText, { color: colors.textMuted }]}>正在准备波泡泡...</Text>
        </View>
      </SafeAreaProvider>
    );
  }

  const savedVocabulary = getSavedVocabularyItems(receipts);
  const purchasedNames = getPurchasedItemNames(receipts);
  const navTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: colors.background,
      card: colors.background,
      text: colors.text,
      border: colors.border,
      primary: colors.accent,
    },
  };

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navTheme}>
        <StatusBar style="dark" />
        <RootStack.Navigator
          screenOptions={{
            headerShadowVisible: false,
            headerStyle: { backgroundColor: colors.background },
            headerTitleStyle: { fontWeight: '700', color: colors.text },
            headerTintColor: colors.text,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <RootStack.Screen name="Main" options={{ headerShown: false }}>
            {(props) => (
              <Tab.Navigator
                screenOptions={({ route }) => ({
                  headerShown: false,
                  tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopColor: colors.border,
                    height: 78,
                    paddingBottom: 10,
                    paddingTop: 8,
                  },
                  tabBarActiveTintColor: colors.tabActive,
                  tabBarInactiveTintColor: colors.tabIcon,
                  tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
                  tabBarIcon: ({ focused, color, size }) => (
                    route.name === 'Capture' ? null : <Ionicons name={getTabIcon(route.name, focused)} size={size + 2} color={color} />
                  ),
                })}
              >
                <Tab.Screen name="Records" options={{ tabBarLabel: '记录' }}>
                  {(tabProps) => (
                    <DashboardScreen
                      {...tabProps}
                      navigation={props.navigation}
                      receipts={receipts}
                      shoppingItems={shoppingItems}
                      colors={colors}
                    />
                  )}
                </Tab.Screen>
                <Tab.Screen
                  name="Capture"
                  options={{
                    tabBarLabel: () => null,
                    tabBarButton: (tabBarProps) => <CaptureTabButton {...tabBarProps} colors={colors} />,
                  }}
                >
                  {(tabProps) => (
                    <AddReceiptScreen
                      {...tabProps}
                      navigation={props.navigation}
                      onSave={addReceipt}
                      aiSettings={aiSettings}
                      colors={colors}
                    />
                  )}
                </Tab.Screen>
                <Tab.Screen name="Profile" options={{ tabBarLabel: '我的' }}>
                  {(tabProps) => (
                    <PersonalScreen
                      {...tabProps}
                      navigation={props.navigation}
                      colors={colors}
                      currentThemeName={palette.name}
                    />
                  )}
                </Tab.Screen>
              </Tab.Navigator>
            )}
          </RootStack.Screen>
          <RootStack.Screen name="History" options={{ title: '历史记录' }}>
            {(props) => <HistoryScreen {...props} receipts={receipts} colors={colors} />}
          </RootStack.Screen>
          <RootStack.Screen name="ShoppingList" options={{ title: '购物清单' }}>
            {(props) => (
              <ShoppingListScreen
                {...props}
                shoppingItems={shoppingItems}
                purchasedNames={purchasedNames}
                onAddItem={addShoppingItem}
                onToggleItem={toggleShoppingItem}
                onRemoveItem={removeShoppingItem}
                colors={colors}
              />
            )}
          </RootStack.Screen>
          <RootStack.Screen name="CategoryStats" options={{ title: '分类消费' }}>
            {(props) => <CategoryStatsScreen {...props} receipts={receipts} colors={colors} />}
          </RootStack.Screen>
          <RootStack.Screen name="Vocabulary" options={{ title: '词汇本' }}>
            {(props) => <VocabularyScreen {...props} items={savedVocabulary} colors={colors} />}
          </RootStack.Screen>
          <RootStack.Screen name="ModelSettings" options={{ title: '识别服务' }}>
            {(props) => <SettingsScreen {...props} aiSettings={aiSettings} onSave={updateAiSettings} colors={colors} />}
          </RootStack.Screen>
          <RootStack.Screen name="ThemeSettings" options={{ title: '主题设置' }}>
            {(props) => <ThemeSettingsScreen {...props} currentThemeId={themeSettings.themeId} onSaveTheme={updateThemeSettings} colors={colors} />}
          </RootStack.Screen>
          <RootStack.Screen name="ReceiptDetail" options={{ title: '小票详情' }}>
            {(props) => {
              const receipt = receipts.find((entry) => entry.id === props.route.params.receiptId);
              if (!receipt) {
                return (
                  <View style={[styles.missingScreen, { backgroundColor: colors.background }]}>
                    <Text style={[styles.missingTitle, { color: colors.text }]}>没有找到这张小票</Text>
                    <Text style={[styles.missingText, { color: colors.textMuted }]}>它可能已经被删除，或者还没有成功保存。</Text>
                  </View>
                );
              }

              return (
                <ReceiptDetailScreen
                  {...props}
                  receipt={receipt}
                  colors={colors}
                  onToggleConsumed={(itemId) =>
                    updateReceipt(receipt.id, (currentReceipt) => ({
                      ...currentReceipt,
                      items: currentReceipt.items.map((item) =>
                        item.id === itemId ? { ...item, isConsumed: !item.isConsumed } : item
                      ),
                    }))
                  }
                  onToggleVocabularySaved={(itemId) =>
                    updateReceipt(receipt.id, (currentReceipt) => ({
                      ...currentReceipt,
                      items: currentReceipt.items.map((item) =>
                        item.id === itemId ? { ...item, isVocabularySaved: !item.isVocabularySaved } : item
                      ),
                    }))
                  }
                />
              );
            }}
          </RootStack.Screen>
        </RootStack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: { fontSize: 15 },
  captureButtonWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    minWidth: 88,
  },
  captureButtonShadow: {
    position: 'absolute',
    top: 2,
    width: 66,
    height: 66,
    borderRadius: 33,
    opacity: 0.45,
  },
  captureButton: {
    top: -18,
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'flex-start',
    borderWidth: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 8,
    paddingTop: 8,
  },
  captureButtonLabel: {
    marginTop: 0,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.2,
    lineHeight: 12,
  },
  missingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 10,
  },
  missingTitle: { fontSize: 22, fontWeight: '700' },
  missingText: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
});