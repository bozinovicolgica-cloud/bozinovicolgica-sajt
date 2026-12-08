import 'server-only';
import { META_PIXEL_ID } from '@/lib/pixel';

const env = (k: string) => (process.env[k] || '').trim();

export const siteUrl = () => env('NEXT_PUBLIC_SITE_URL') || 'http://localhost:3000';

export const stripeConfig = () => ({
  secretKey: env('STRIPE_SECRET_KEY'),
  webhookSecret: env('STRIPE_WEBHOOK_SECRET'),
  priceId: env('STRIPE_PRICE_ID') || null, // bez njega: cena PRICE_EUR iz lib/content.ts
  locale: env('STRIPE_LOCALE') || 'hr', // Stripe nema srpski; hrvatski je najbliži
});

export const deliveryNote = () => env('DELIVERY_NOTE') || 'Materijale ti šaljem na email u roku od 24 sata.';

export const supabaseConfig = () => ({ url: env('SUPABASE_URL'), key: env('SUPABASE_SERVICE_ROLE_KEY') });

export const emailConfig = () => ({
  apiKey: env('RESEND_API_KEY'),
  from: env('EMAIL_FROM') || 'Olgica Božinović <onboarding@resend.dev>',
  replyTo: env('EMAIL_REPLY_TO') || undefined,
  owner: env('OWNER_EMAIL'),
});

export const webhookConfig = () => ({
  order: env('ORDER_WEBHOOK_URL'),
  quiz: env('QUIZ_WEBHOOK_URL'),
  secret: env('WEBHOOK_SECRET'),
});

/** Airtable CRM (base „Client Tracking“): Personal Access Token i ID baze (app...). */
export const airtableConfig = () => {
  const token = env('AIRTABLE_TOKEN');
  const baseId = env('AIRTABLE_BASE_ID');
  return {
    token,
    baseId,
    enabled: !!(token && baseId),
    clients: env('AIRTABLE_CLIENTS_TABLE') || 'Klijenti',
    orders: env('AIRTABLE_ORDERS_TABLE') || 'Porudžbine',
    // prijave sa protokol.bozinovicolgica.rs (Protokol ishrane)
    leads: env('AIRTABLE_LEADS_TABLE') || 'Protokol prijave',
    // ID-jevi tabela trebaju za link na red u Telegram porukama (airtable.com/app…/tbl…/rec…)
    leadsTableId: env('AIRTABLE_LEADS_TABLE_ID') || 'tbl17gLinq35Dcrxv',
    // „Pozivi“: red pravi Vukasinova Cal.com automatizacija, tu Olgica upisuje beleške o pozivu
    callsTableId: env('AIRTABLE_CALLS_TABLE_ID') || 'tblrhiGOmDoPXSeXy',
    // kviz korak po korak (quiz_sessions): gde posetioci stanu i šta su do tada odgovorili
    quizSteps: env('AIRTABLE_QUIZ_TABLE') || 'Kviz koraci',
    products: env('AIRTABLE_PRODUCTS_TABLE') || 'Programi i Proizvodi',
    // red u „Programi i Proizvodi“ za koji se vezuje kupovina sa ovog sajta
    product: env('AIRTABLE_PRODUCT') || 'Protokol čišćenja jetre',
    // Airtable Free plan dozvoljava 1000 API poziva mesečno, pa u Airtable ide samo CRM (prijave, klijenti, porudžbine).
    // „Analitika sajta“ troši 2 poziva po svakoj poseti i kliku: isključena, brojevi su u Supabase-u (/forma-rezultati).
    stats: env('AIRTABLE_STATS').toLowerCase() === 'on',
    // „Kviz koraci“ troši 1 poziv i 1 red po prolazu kroz kviz: isključeno, podaci su u Supabase-u (quiz_sessions).
    quizStepsSync: env('AIRTABLE_QUIZ_STEPS').toLowerCase() === 'on',
    // Klijent u „Klijenti“ za svaku prijavu (2 poziva po prijavi). `off` ostavlja samo red u „Protokol prijave“.
    leadClients: env('AIRTABLE_LEAD_CLIENTS').toLowerCase() !== 'off',
  };
};

/**
 * Olgica Reminder bot (Render). Sajt mu posle Cal.com webhooka javi da je poziv zakazan, pomeren ili otkazan:
 * bot tada učita „Pozivi“ i vrati link na red tog poziva, pa sajt za taj link ne troši Airtable pozive.
 * Ključ računaju obe strane isto: POKE_SECRET ako je postavljen na obe, inače iz ID-ja Airtable baze.
 */
export const reminderBot = () => ({
  url: (env('REMINDER_BOT_URL') || 'https://olgica-reminder-bot.onrender.com').replace(/\/+$/, ''),
  secret: env('POKE_SECRET') || `olgica-poke:${env('AIRTABLE_BASE_ID')}`,
});

/** Telegram bot koji Olgici javlja nove prijave (token od @BotFather, chat_id iz scripts/telegram-chat-id.mjs). */
export const telegramConfig = () => ({
  token: env('TELEGRAM_BOT_TOKEN'),
  chatId: env('TELEGRAM_CHAT_ID'),
  // Kopija svake poruke još nekome (npr. Vukašinu): chat_id-jevi odvojeni zarezom. Svako mora prvo da pošalje botu /start.
  ccChatIds: env('TELEGRAM_CC_CHAT_IDS').split(',').map((s) => s.trim()).filter(Boolean),
});

/**
 * Da li ocena, rezultat i odgovori iz kviza (podaci o zdravlju) idu u Airtable i na Telegram.
 *   off   (podrazumevano) samo ime, kontakt, status i oznaka da je lead iz kviza
 *   score + ocena 0–100 i rezultat
 *   full  + i odgovori pitanje po pitanje
 * U Supabase-u se sve čuva uvek. Uključuje se tek uz Olgičinu saglasnost i ažuriran tekst saglasnosti.
 */
export const quizDetails = (): 'off' | 'score' | 'full' => {
  const v = env('QUIZ_DETAILS').toLowerCase();
  return v === 'full' || v === 'score' ? v : 'off';
};

/**
 * Meta Conversions API: prijave se javljaju Meti i sa servera (lib/server/meta-capi.ts),
 * da Pixel u brauzeru ne bude jedini izvor. Token se pravi u Events Manager-u
 * (Settings → Conversions API → Generate access token) i stavlja na Vercel.
 * META_TEST_EVENT_CODE se koristi samo privremeno, za „Test events“ u Events Manager-u.
 */
export const metaCapiConfig = () => ({
  // Isti piksel koji se učitava u brauzeru (lib/pixel.ts), da server i Pixel pišu u isti dataset.
  pixelId: META_PIXEL_ID,
  token: env('META_CAPI_TOKEN'),
  testCode: env('META_TEST_EVENT_CODE') || undefined,
});

/**
 * Alat za email marketing: kontakt sa landinga „Kviz o jetri" se, uz prijavu, upisuje i tamo,
 * jer ta stranica služi kao ulaz u Olgičin email marketing.
 *
 *   EMAIL_MARKETING=mailerlite  MailerLite (API ključ iz Integrations -> Developer API)
 *   EMAIL_MARKETING=webhook     bilo koji drugi alat preko Make/Zapier webhooka
 *   bez vrednosti               isključeno (prijava i dalje ide u Supabase, Airtable i Telegram)
 *
 * EMAIL_MARKETING_TAG je oznaka pod kojom se upisuju kontakti sa ove stranice; MailerLite ih
 * dodaje u grupu EMAIL_MARKETING_GROUP (ID grupe iz adrese u MailerLite-u), a webhook dobija
 * tag u telu zahteva. Naziv alata, grupu i tag potvrđuje klijentkinja pre puštanja.
 */
export const emailMarketingConfig = () => {
  const provider = env('EMAIL_MARKETING').toLowerCase();
  const apiKey = env('EMAIL_MARKETING_API_KEY');
  const webhook = env('EMAIL_MARKETING_WEBHOOK_URL');
  return {
    provider: provider === 'mailerlite' || provider === 'webhook' ? provider : ('' as const),
    apiKey,
    webhook,
    group: env('EMAIL_MARKETING_GROUP'),
    tag: env('EMAIL_MARKETING_TAG') || 'kviz-jetra',
    enabled: provider === 'mailerlite' ? !!apiKey : provider === 'webhook' ? !!webhook : false,
  };
};
