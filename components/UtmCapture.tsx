'use client';
import { useEffect } from 'react';
import { captureUtm } from '@/lib/utm';

/**
 * Pamti UTM parametre reklame za ovu posetu (vidi lib/utm.ts). Na programskoj stranici to
 * radi components/Modals.tsx; stranice bez modala (landing /kviz-jetra) ubacuju ovu komponentu.
 */
export default function UtmCapture() {
  useEffect(() => { captureUtm(); }, []);
  return null;
}
