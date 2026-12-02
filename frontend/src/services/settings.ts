import { useEffect, useState } from 'react';
import { get } from './api';

export interface Settings {
  [lang: string]: { [key: string]: string };
}

let cache: Settings | null = null;
let inflight: Promise<Settings> | null = null;

export function useSettings(): { settings: Settings | null; loading: boolean } {
  const [settings, setSettings] = useState<Settings | null>(cache);
  const [loading, setLoading] = useState(!cache);
  useEffect(() => {
    if (cache) return;
    inflight ||= get<Settings>('/public/settings').then((s) => { cache = s; return s; });
    inflight.then((s) => { setSettings(s); setLoading(false); }).catch(() => setLoading(false));
  }, []);
  return { settings, loading };
}

export function clearSettingsCache() { cache = null; inflight = null; }

export function getSetting(settings: Settings | null, key: string, lang: string): string {
  return settings?.[lang]?.[key] ?? settings?.en?.[key] ?? '';
}
