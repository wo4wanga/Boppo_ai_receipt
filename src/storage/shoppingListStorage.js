import AsyncStorage from '@react-native-async-storage/async-storage';

const SHOPPING_LIST_KEY = 'receipt-note/shopping-list';

export async function loadShoppingList() {
  const raw = await AsyncStorage.getItem(SHOPPING_LIST_KEY);
  if (!raw) {
    return [];
  }

  return JSON.parse(raw);
}

export async function saveShoppingList(items) {
  await AsyncStorage.setItem(SHOPPING_LIST_KEY, JSON.stringify(items));
}