"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  type AppSettings,
  DEFAULT_SETTINGS,
  createFormatters,
  getLocaleForCurrency,
  loadSettings,
  saveSettings,
} from "@/lib/dashboard/settings";

type SettingsContextValue = {
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetSettings: () => void;
  formatCurrency: (value: number) => string;
  formatQuantity: (quantity: number, unit: string) => string;
  formatNumber: (value: number) => string;
  formatPercent: (value: number) => string;
  formatDuration: (minutes: number) => string;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    async function hydrateSettings() {
      try {
        const response = await fetch("/api/settings");
        if (response.ok) {
          const payload = (await response.json()) as { data?: AppSettings };
          if (payload.data) {
            setSettings(payload.data);
            saveSettings(payload.data);
            setHydrated(true);
            return;
          }
        }
      } catch {
        // Fallback a localStorage si la API no está disponible.
      }

      setSettings(loadSettings());
      setHydrated(true);
    }

    void hydrateSettings();
  }, []);

  const persistSettings = useCallback(async (next: AppSettings) => {
    saveSettings(next);
    try {
      await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
    } catch {
      // Los cambios quedan en localStorage aunque falle la red.
    }
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((current) => {
      const next: AppSettings = {
        ...current,
        ...patch,
        locale:
          patch.locale ??
          (patch.currency
            ? getLocaleForCurrency(patch.currency)
            : current.locale),
      };

      void persistSettings(next);
      return next;
    });
  }, [persistSettings]);

  const resetSettings = useCallback(() => {
    void persistSettings(DEFAULT_SETTINGS);
    setSettings(DEFAULT_SETTINGS);
  }, [persistSettings]);

  const formatters = useMemo(() => createFormatters(settings), [settings]);

  const value = useMemo(
    () => ({
      settings,
      updateSettings,
      resetSettings,
      ...formatters,
    }),
    [settings, updateSettings, resetSettings, formatters],
  );

  if (!hydrated) {
    return (
      <SettingsContext.Provider value={value}>
        {children}
      </SettingsContext.Provider>
    );
  }

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
}

export function useAppSettings() {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error("useAppSettings debe usarse dentro de SettingsProvider");
  }

  return context;
}
