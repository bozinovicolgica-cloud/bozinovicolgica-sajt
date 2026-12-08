/**
 * UTM parametri reklame za ovu posetu. `captureUtm()` ih zapamti čim posetilac uđe sa reklame
 * (sessionStorage, ključ `ob_utm`), pa ostaju i kad prošeta po sajtu i adresa ih više nema.
 * Zove ga components/Modals.tsx na programskoj stranici i components/UtmCapture.tsx na landingu.
 */
const KEY = 'ob_utm';

const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'country', 'utm_country', 'fbclid', 'gclid'] as const;

export function captureUtm(): void {
  if (typeof window === 'undefined') return;
  try {
    const p = new URLSearchParams(location.search);
    const keep: Record<string, string> = {};
    KEYS.forEach((k) => { const v = p.get(k); if (v) keep[k] = v.slice(0, 200); });
    if (Object.keys(keep).length) sessionStorage.setItem(KEY, JSON.stringify(keep));
  } catch {}
}

export function storedUtm(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) || '{}');
    return v && typeof v === 'object' ? (v as Record<string, string>) : {};
  } catch {
    return {};
  }
}
