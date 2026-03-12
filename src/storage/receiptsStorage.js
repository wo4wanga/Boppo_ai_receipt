import AsyncStorage from '@react-native-async-storage/async-storage';

const RECEIPTS_KEY = 'receipt-note/receipts';

export async function loadReceipts() {
  const raw = await AsyncStorage.getItem(RECEIPTS_KEY);
  if (!raw) {
    return [];
  }

  return JSON.parse(raw);
}

export async function saveReceipts(receipts) {
  await AsyncStorage.setItem(RECEIPTS_KEY, JSON.stringify(receipts));
}
