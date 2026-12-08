import 'server-only';
import { emailMarketingConfig } from './config';

/**
 * Upis kontakta u alat za email marketing. Landing „Kviz o jetri" je ulaz u email marketing,
 * pa svaki lead sa njega ide i tamo, pod tagom iz EMAIL_MARKETING_TAG (vidi config.ts).
 *
 * Dva načina, zato što naziv alata još nije potvrđen:
 *   mailerlite  direktno preko API-ja (upsert po emailu, pa ponovljen upis ne pravi duplikat)
 *   webhook     telo zahteva ide na Make/Zapier scenario koji upisuje u bilo koji drugi alat
 *
 * Greška se samo loguje: email marketing nikad ne sme da obori prijavu iz kviza.
 */
export async function addSubscriber(sub: {
  email: string;
  name?: string | null;
  phone?: string | null;
  /** Dodatne oznake uz onu iz EMAIL_MARKETING_TAG (npr. oznaka stranice). */
  tags?: string[];
  fields?: Record<string, string | number | null>;
}): Promise<boolean> {
  const cfg = emailMarketingConfig();
  if (!cfg.enabled || !sub.email) return false;
  const tags = [cfg.tag, ...(sub.tags ?? [])].filter(Boolean);
  try {
    if (cfg.provider === 'mailerlite') {
      const res = await fetch('https://connect.mailerlite.com/api/subscribers', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg.apiKey}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          email: sub.email,
          fields: {
            ...(sub.name ? { name: sub.name } : {}),
            ...(sub.phone ? { phone: sub.phone } : {}),
            ...(sub.fields ?? {}),
          },
          ...(cfg.group ? { groups: [cfg.group] } : {}),
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) console.error('[email-marketing] mailerlite', res.status, await res.text().catch(() => ''));
      return res.ok;
    }
    const res = await fetch(cfg.webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: sub.email, name: sub.name ?? '', phone: sub.phone ?? '', tags, fields: sub.fields ?? {} }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error('[email-marketing] webhook', res.status);
    return res.ok;
  } catch (e) {
    console.error('[email-marketing] failed', e);
    return false;
  }
}
