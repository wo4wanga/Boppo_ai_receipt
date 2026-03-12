import { useCallback, useEffect, useState } from 'react';
import { loadReceipts, saveReceipts } from '../storage/receiptsStorage';
import { normalizeReceipt } from '../utils';

export function useReceipts() {
  const [receipts, setReceipts] = useState([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    loadReceipts()
      .then((result) => {
        if (isMounted) {
          setReceipts(result.map(normalizeReceipt).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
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

  const persist = useCallback(async (nextReceipts) => {
    const sorted = nextReceipts
      .map(normalizeReceipt)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    setReceipts(sorted);
    await saveReceipts(sorted);
  }, []);

  const addReceipt = useCallback(async (receipt) => {
    await persist([receipt, ...receipts]);
  }, [persist, receipts]);

  const updateReceipt = useCallback(async (receiptId, updater) => {
    const nextReceipts = receipts.map((receipt) =>
      receipt.id === receiptId ? normalizeReceipt(updater(receipt)) : receipt
    );

    await persist(nextReceipts);
  }, [persist, receipts]);

  return {
    receipts,
    isReady,
    addReceipt,
    updateReceipt,
  };
}