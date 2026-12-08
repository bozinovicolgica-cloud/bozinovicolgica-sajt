import { NextResponse } from "next/server";
import { programName, siteForExperiment } from "@/lib/protokol/ab";
import { LEAD_STATUS, findLeadUrl, setProtokolLeadStatus, syncQuizSessions } from "@/lib/server/airtable";
import { telegramConfig } from "@/lib/server/config";
import { supabase } from "@/lib/server/integrations";
import { notifyNoBooking } from "@/lib/server/telegram";
import { bump } from "@/lib/server/site-stats";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Posle koliko minuta bez zakazanog poziva Olgica dobija „hot lead, pozovi“.
 * Sat kreće kad je prijava poslata, a to je trenutak kad se otvori kalendar (poslednji korak forme).
 */
const MINUTES = Number(process.env.LEAD_FOLLOWUP_MINUTES) || 5;

// Poziva ga Supabase pg_cron svake minute (0006_followup_every_minute.sql), pa poruka stiže 5-6 min posle prijave.
// Bezbedno je i kad ga pozove bilo ko: svaka prijava se javlja tačno jednom, samo posle MINUTES.
export async function POST() {
  const db = supabase();
  if (!db) return NextResponse.json({ ok: false }, { status: 503 });
  // Kviz korak po korak u Airtable „Kviz koraci“ (nezavisno od Telegrama). Greška ovde ne sme da zaustavi alarme.
  const quizSessions = await syncQuizSessions(db).catch((e) => {
    console.error("[followup] kviz koraci", e);
    return 0;
  });
  const { token, chatId } = telegramConfig();
  if (!token || !chatId) return NextResponse.json({ ok: true, skipped: "telegram", quizSessions });

  const now = Date.now();
  const { data, error } = await db
    .from("lp_leads")
    .select("id")
    .is("booked_at", null)
    .is("followup_sent_at", null)
    .lt("created_at", new Date(now - MINUTES * 60_000).toISOString())
    .gt("created_at", new Date(now - 24 * 3_600_000).toISOString())
    .limit(20);
  if (error) {
    console.error("[followup]", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  let sent = 0;
  for (const { id } of data) {
    // prijava se prvo zauzme, da dva istovremena poziva ne pošalju istu poruku
    const { data: claimed } = await db
      .from("lp_leads")
      .update({ followup_sent_at: new Date().toISOString(), status: "pozvati" })
      .eq("id", id)
      .is("followup_sent_at", null)
      .is("booked_at", null)
      .select("*"); // * a ne spisak kolona: quiz_* postoje tek posle 0010, a upit ne sme da pukne bez njih
    const l = claimed?.[0];
    if (!l) continue;
    const ok = await notifyNoBooking(
      {
        name: l.name,
        phone: l.phone,
        email: l.email,
        who: l.who,
        program: programName(l.experiment),
        source: [l.utm_source, l.utm_campaign].filter(Boolean).join(" / ") || l.form_location || null,
        isQa: l.is_qa,
        quiz: l.quiz_result ? { rating: l.quiz_rating ?? null, result: l.quiz_result, answers: l.quiz_answers ?? null } : null,
        // red prijave u „Protokol prijave“, da Olgica sa telefona upiše beleške (poziva još nema)
        airtableUrl: await findLeadUrl(l.id),
      },
      MINUTES,
    );
    if (!ok) {
      // Telegram nije prošao: sledeći krug pokušava ponovo
      await db.from("lp_leads").update({ followup_sent_at: null, status: "nova" }).eq("id", id);
      continue;
    }
    await setProtokolLeadStatus(id, LEAD_STATUS.call);
    if (!l.is_qa) await bump(siteForExperiment(l.experiment), { alarm: 1 });
    sent++;
  }
  return NextResponse.json({ ok: true, sent, quizSessions });
}

export const GET = POST;
