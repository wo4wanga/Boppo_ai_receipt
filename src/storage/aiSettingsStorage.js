import AsyncStorage from '@react-native-async-storage/async-storage';

const AI_SETTINGS_KEY = 'receipt-note/ai-settings';

export async function loadAiSettings() {
  const raw = await AsyncStorage.getItem(AI_SETTINGS_KEY);
  if (!raw) {
    return null;
  }

  return JSON.parse(raw);
}

export async function saveAiSettings(settings) {
  await AsyncStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(settings));
}