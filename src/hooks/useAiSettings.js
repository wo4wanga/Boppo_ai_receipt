import { useCallback, useEffect, useState } from 'react';
import { loadAiSettings, saveAiSettings } from '../storage/aiSettingsStorage';

const defaultSettings = {
  baseUrl: 'https://ai.chatboxai.app/v1',
  apiKey: 'e2cbeb23-fdf5-4969-a8b5-5b5841b66cc0',
  model: 'gpt-5.2',
  translationModel: 'gpt-5.2',
  enableAiParsing: true,
  enableAiTranslation: true,
};

export function useAiSettings() {
  const [aiSettings, setAiSettings] = useState(defaultSettings);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    loadAiSettings()
      .then((result) => {
        if (isMounted) {
          setAiSettings({ ...defaultSettings, ...(result || {}) });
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

  const updateAiSettings = useCallback(async (nextValues) => {
    const nextSettings = { ...defaultSettings, ...nextValues };
    setAiSettings(nextSettings);
    await saveAiSettings(nextSettings);
  }, []);

  return {
    aiSettings,
    isReady,
    updateAiSettings,
  };
}