import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_KEY = 'receipt-note/theme';

export async function loadThemeSettings() {
  const raw = await AsyncStorage.getItem(THEME_KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function saveThemeSettings(settings) {
  await AsyncStorage.setItem(THEME_KEY, JSON.stringify(settings));
}