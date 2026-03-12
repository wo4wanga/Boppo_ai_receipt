export const CATEGORY_OPTIONS = ['食品', '饮料', '日用品', '零食', '其他'];

export const demoItems = [
  { nameJa: '牛乳', nameZh: '牛奶', nameEn: 'Milk', unitPrice: 198, category: '饮料' },
  { nameJa: '食パン', nameZh: '吐司', nameEn: 'Bread', unitPrice: 120, category: '食品' },
  { nameJa: 'たまご', nameZh: '鸡蛋', nameEn: 'Eggs', unitPrice: 260, category: '食品' },
];

const categoryKeywords = {
  饮料: ['牛乳', 'ミルク', '茶', '水', 'コーヒー', 'ジュース', '饮料', 'milk', 'water'],
  食品: ['パン', 'たまご', '卵', '肉', '野菜', '米', '豆腐', '面', 'bread', 'egg'],
  日用品: ['洗剤', 'ティッシュ', '歯ブラシ', 'シャンプー', 'soap', 'paper'],
  零食: ['菓子', 'チョコ', 'スナック', 'アイス', 'cookie', 'snack'],
};

export const classifyItem = (value = '') => {
  const normalized = value.toLowerCase();
  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some((keyword) => normalized.includes(keyword.toLowerCase()))) {
      return category;
    }
  }

  return '其他';
};

export const normalizeReceiptItem = (item, index = 0) => ({
  id: item.id || `item-${Date.now()}-${index}`,
  nameJa: item.nameJa || '',
  nameZh: item.nameZh || '',
  nameEn: item.nameEn || '',
  unitPrice: Number(item.unitPrice || 0),
  isConsumed: Boolean(item.isConsumed),
  isVocabularySaved: Boolean(item.isVocabularySaved),
  category: item.category || classifyItem(item.nameJa || item.nameZh || item.nameEn || ''),
});

export const createDemoReceiptDraft = (imageUri) => ({
  imageUri,
  purchaseDate: new Date().toISOString().slice(0, 10),
  storeName: 'My Basket',
  items: demoItems.map((item, index) => normalizeReceiptItem({
    ...item,
    id: `draft-${Date.now()}-${index}`,
  }, index)),
});

export const createReceiptDraftFromParsedData = (parsedReceipt) => ({
  imageUri: parsedReceipt.imageUri,
  purchaseDate: parsedReceipt.purchaseDate || new Date().toISOString().slice(0, 10),
  storeName: parsedReceipt.storeName || '',
  items: (parsedReceipt.items || []).map((item, index) => normalizeReceiptItem(item, index)),
});

export const toCurrency = (amount) => `¥${Number(amount || 0).toLocaleString('ja-JP')}`;

export const getReceiptTotal = (items) =>
  items.reduce((sum, item) => sum + Number(item.unitPrice || 0), 0);

export const getLanguageLabel = (language) => {
  switch (language) {
    case 'zh':
      return '中文';
    case 'en':
      return 'English';
    default:
      return '日本語';
  }
};

export const getItemDisplayName = (item, language) => {
  if (language === 'zh') {
    return item.nameZh || item.nameJa;
  }

  if (language === 'en') {
    return item.nameEn || item.nameJa;
  }

  return item.nameJa;
};

export const normalizeReceipt = (receipt) => ({
  ...receipt,
  items: (receipt.items || []).map((item, index) => normalizeReceiptItem(item, index)),
  totalAmount: Number(receipt.totalAmount || getReceiptTotal(receipt.items || [])),
  createdAt: receipt.createdAt || new Date().toISOString(),
});

export const buildReceiptFromDraft = (draft) => {
  const items = (draft.items || []).map((item, index) => normalizeReceiptItem(item, index));

  return {
    id: `receipt-${Date.now()}`,
    imageUri: draft.imageUri,
    purchaseDate: draft.purchaseDate,
    storeName: draft.storeName,
    items,
    totalAmount: getReceiptTotal(items),
    createdAt: new Date().toISOString(),
  };
};

export const getUnconsumedItemCount = (receipts) =>
  receipts.reduce(
    (sum, receipt) => sum + receipt.items.filter((item) => !item.isConsumed).length,
    0
  );

export const getCategoryTotals = (receipts) => {
  const totals = {};

  receipts.forEach((receipt) => {
    receipt.items.forEach((item) => {
      const category = item.category || '其他';
      totals[category] = (totals[category] || 0) + Number(item.unitPrice || 0);
    });
  });

  return Object.entries(totals)
    .map(([category, amount]) => ({ category, amount }))
    .sort((left, right) => right.amount - left.amount);
};

export const getSavedVocabularyItems = (receipts) =>
  receipts.flatMap((receipt) =>
    receipt.items
      .filter((item) => item.isVocabularySaved)
      .map((item) => ({
        ...item,
        receiptId: receipt.id,
        purchaseDate: receipt.purchaseDate,
        storeName: receipt.storeName,
      }))
  );

export const getPurchasedItemNames = (receipts) => {
  const names = new Set();
  receipts.forEach((receipt) => {
    receipt.items.forEach((item) => {
      const name = item.nameZh || item.nameJa || item.nameEn;
      if (name) {
        names.add(name.trim().toLowerCase());
      }
    });
  });

  return names;
};

export const matchesPurchasedItem = (shoppingItem, purchasedNames) =>
  purchasedNames.has((shoppingItem.name || '').trim().toLowerCase());