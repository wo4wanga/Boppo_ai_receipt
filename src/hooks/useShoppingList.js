import { useCallback, useEffect, useState } from 'react';
import { loadShoppingList, saveShoppingList } from '../storage/shoppingListStorage';

const normalizeShoppingItem = (item, index = 0) => ({
  id: item.id || `shopping-${Date.now()}-${index}`,
  name: item.name || '',
  quantity: item.quantity || '1',
  isCompleted: Boolean(item.isCompleted),
  createdAt: item.createdAt || new Date().toISOString(),
});

export function useShoppingList() {
  const [shoppingItems, setShoppingItems] = useState([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    loadShoppingList()
      .then((result) => {
        if (isMounted) {
          setShoppingItems(result.map(normalizeShoppingItem));
          setIsReady(true);
        }
      })
      .catch(() => {
        if (isMounted) {
          setIsReady(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const persist = useCallback(async (nextItems) => {
    const normalized = nextItems.map(normalizeShoppingItem);
    setShoppingItems(normalized);
    await saveShoppingList(normalized);
  }, []);

  const addShoppingItem = useCallback(async (name, quantity = '1') => {
    await persist([
      {
        id: `shopping-${Date.now()}`,
        name,
        quantity,
        isCompleted: false,
        createdAt: new Date().toISOString(),
      },
      ...shoppingItems,
    ]);
  }, [persist, shoppingItems]);

  const toggleShoppingItem = useCallback(async (itemId) => {
    await persist(
      shoppingItems.map((item) =>
        item.id === itemId ? { ...item, isCompleted: !item.isCompleted } : item
      )
    );
  }, [persist, shoppingItems]);

  const removeShoppingItem = useCallback(async (itemId) => {
    await persist(shoppingItems.filter((item) => item.id !== itemId));
  }, [persist, shoppingItems]);

  return {
    shoppingItems,
    isReady,
    addShoppingItem,
    toggleShoppingItem,
    removeShoppingItem,
  };
}