import { classifyItem } from '../utils';

const DEFAULT_BASE_URL = 'https://api.openai.com/v1';

function buildPrompt(enableAiTranslation) {
  return [
    'You are extracting structured data from a Japanese shopping receipt image.',
    'Return JSON only. No markdown. No explanation.',
    'If a field is unknown, use an empty string or 0.',
    'The JSON schema is:',
    '{',
    '  "purchaseDate": "YYYY-MM-DD or empty string",',
    '  "storeName": "string",',
    '  "subtotalAmount": number,',
    '  "totalAmount": number,',
    '  "items": [',
    '    {',
    '      "nameJa": "string",',
    `      "nameZh": "${enableAiTranslation ? 'string' : ''}",`,
    `      "nameEn": "${enableAiTranslation ? 'string' : ''}",`,
    '      "unitPrice": number,',
    '      "category": "食品|饮料|日用品|零食|其他"',
    '    }',
    '  ]',
    '}',
    'Rules:',
    '- Focus on purchased products and ignore addresses, phone numbers, points, cashier ids, and payment method lines.',
    '- Extract each purchased line item once.',
    '- Prices must be numbers without currency symbols.',
    '- purchaseDate must be normalized to YYYY-MM-DD when possible.',
    '- category should be one of the listed Chinese categories.',
    enableAiTranslation
      ? '- Translate each product name from Japanese into Simplified Chinese and English.'
      : '- Keep nameZh and nameEn as empty strings.',
  ].join('\n');
}

function parseJsonSafely(text) {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error(`模型返回内容不是合法 JSON：${trimmed.slice(0, 200)}`);
  }
}

function normalizeParsedReceipt(parsed) {
  const items = Array.isArray(parsed.items)
    ? parsed.items
        .filter((item) => item && (item.nameJa || item.nameZh || item.nameEn))
        .map((item, index) => ({
          id: `draft-ai-${Date.now()}-${index}`,
          nameJa: item.nameJa || '',
          nameZh: item.nameZh || '',
          nameEn: item.nameEn || '',
          unitPrice: Number(item.unitPrice || 0),
          category: item.category || classifyItem(item.nameJa || item.nameZh || item.nameEn || ''),
          isConsumed: false,
          isVocabularySaved: false,
        }))
    : [];

  return {
    imageUri: parsed.imageUri,
    purchaseDate: parsed.purchaseDate || new Date().toISOString().slice(0, 10),
    storeName: parsed.storeName || '',
    subtotalAmount: Number(parsed.subtotalAmount || 0),
    totalAmount: Number(parsed.totalAmount || items.reduce((sum, item) => sum + item.unitPrice, 0)),
    items,
  };
}

function normalizeBaseUrl(baseUrl) {
  return (baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '');
}

function extractContentFromSse(rawText) {
  const lines = rawText.split('\n');
  let answer = '';

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line.startsWith('data:')) {
      continue;
    }

    const payload = line.slice(5).trim();
    if (!payload || payload === '[DONE]') {
      continue;
    }

    let parsed;
    try {
      parsed = JSON.parse(payload);
    } catch {
      continue;
    }

    const chunk = parsed?.choices?.[0]?.delta?.content ?? '';
    if (chunk) {
      answer += chunk;
    }
  }

  return answer.trim();
}

export async function parseReceiptImageWithOpenAI(imageAsset, aiSettings) {
  if (!aiSettings?.apiKey) {
    throw new Error('请先填写 API Key');
  }

  if (!aiSettings?.model) {
    throw new Error('请先填写结构化解析模型');
  }

  if (!imageAsset?.base64) {
    throw new Error('当前图片没有 base64 数据，无法发送到模型接口');
  }

  const mimeType = imageAsset.mimeType || 'image/jpeg';
  const baseUrl = normalizeBaseUrl(aiSettings.baseUrl);

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${aiSettings.apiKey}`,
    },
    body: JSON.stringify({
      model: aiSettings.model,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: buildPrompt(Boolean(aiSettings.enableAiTranslation)),
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:${mimeType};base64,${imageAsset.base64}`,
              },
            },
          ],
        },
      ],
      stream: true,
    }),
  });

  const rawText = await response.text();

  if (!response.ok) {
    throw new Error(rawText || '模型接口请求失败');
  }

  if (!rawText.trim()) {
    throw new Error('模型接口返回了空响应');
  }

  const content = extractContentFromSse(rawText);
  if (!content) {
    throw new Error(`模型没有返回正文：${rawText.slice(0, 500)}`);
  }

  const parsed = parseJsonSafely(content);
  return normalizeParsedReceipt({ ...parsed, imageUri: imageAsset.uri });
}