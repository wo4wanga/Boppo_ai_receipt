import { useCallback, useEffect, useState } from 'react';
import { loadThemeSettings, saveThemeSettings } from '../storage/themeStorage';
import { defaultThemeId } from '../theme/palettes';

const defaultSettings = {
  themeId: defaultThemeId,
};

export function useThemeSettings() {
  const [themeSettings, setThemeSettings] = useState(defaultSettings);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    loadThemeSettings()
      .then((result) => {
        if (mounted) {
          setThemeSettings({ ...defaultSettings, ...(result || {}) });
          setIsReady(true);
        }
      })
      .catch(() => {
        if (mounted) {
          setIsReady(true);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const updateThemeSettings = useCallback(async (nextValues) => {
    const nextSettings = { ...defaultSettings, ...nextValues };
    setThemeSettings(nextSettings);
    await saveThemeSettings(nextSettings);
  }, []);

  return {
    themeSettings,
    isReady,
    updateThemeSettings,
  };
}