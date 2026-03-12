# 数据模型（V1）

## 1. 实体概览

V1 至少需要两个核心实体：

- `Receipt`：一张小票
- `ReceiptItem`：小票中的单个商品

后续可扩展：

- `VocabularyEntry`
- `Category`
- `ShoppingList`

## 2. Receipt

```ts
type Receipt = {
  id: string;
  imagePath: string;
  thumbnailPath?: string;
  purchaseDate: string;
  currency: "JPY";
  subtotalAmount?: number;
  totalAmount: number;
  taxAmount?: number;
  storeName?: string;
  rawOcrText: string;
  ocrStatus: "pending" | "done" | "failed";
  parseStatus: "pending" | "done" | "partial" | "failed";
  createdAt: string;
  updatedAt: string;
};
```

字段说明：

- `imagePath`: 小票原图本地路径
- `rawOcrText`: OCR 返回的原始文本
- `parseStatus`: 用于区分是否需要用户手动修正

## 3. ReceiptItem

```ts
type ReceiptItem = {
  id: string;
  receiptId: string;
  nameJa: string;
  nameZh?: string;
  nameEn?: string;
  displayName?: string;
  unitPrice: number;
  quantity?: number;
  lineTotal?: number;
  categoryId?: string;
  isConsumed: boolean;
  isVocabularySaved: boolean;
  sourceText?: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};
```

字段说明：

- `nameJa`: 小票原始日文商品名
- `nameZh`: 中文翻译
- `nameEn`: 英文翻译
- `isConsumed`: 是否已消耗
- `sourceText`: OCR 原始行文本，便于排查解析问题

## 4. VocabularyEntry（预留）

```ts
type VocabularyEntry = {
  id: string;
  receiptItemId: string;
  wordJa: string;
  wordZh?: string;
  wordEn?: string;
  note?: string;
  createdAt: string;
};
```

## 5. 关系设计

```text
Receipt 1 --- n ReceiptItem
ReceiptItem 1 --- 0..1 VocabularyEntry
```

## 6. 列表页需要的聚合字段

历史列表建议直接计算或缓存：

- 小票日期
- 总金额
- 商品数量
- 未消耗商品数量
- 缩略图路径

## 7. 状态流转建议

### Receipt 状态

```text
captured -> ocr_done -> parsed -> user_confirmed -> saved
```

如果识别失败：

```text
captured -> ocr_failed -> manual_edit -> saved
```

### Item 状态

```text
active -> consumed
```

## 8. 为什么要保留原始文本

保留 `rawOcrText` 和 `sourceText` 的价值：

- 方便排查 OCR 错误
- 方便后续升级解析器
- 旧记录可以重新生成翻译或分类
