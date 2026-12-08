'use client';
import Image from 'next/image';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { CAL_LINK } from '@/lib/content';
import { CalEmbed } from './protokol/CalEmbed';
import { storedUtm } from '@/lib/utm';
import {
  Q, RESULT_TITLES, RESULT_INTROS, CALL_BOX, SECTIONS,
  LIKELY_AFTER_TIPS, OK_AFTER_CHIPS, PREGNANT_AFTER, PREVENT_BTN, PREVENT_TEXT, SCALE_HIGH, SCALE_LOW,
  evaluate, readableAnswers, tipsFor, whyItems,
  type Answers, type ResultKey, type WhyKey,
} from '@/lib/quiz-data';
import { QUIZ_NOTE } from '@/lib/legal';
import { SITE } from '@/lib/site';
import { CTRY_COOKIE, DEFAULT_ISO, dialForCountry, fullPhone, OTHER_COUNTRIES, TOP_COUNTRIES } from '@/lib/phone';
import { COMPANY, EMAIL } from '@/lib/site';
import { metaCookies, newEventId, track } from '@/lib/track';
import { readConsent } from '@/lib/consent';
import { QUIZ_STEP_CONTACT, QUIZ_STEP_RESULT, sendQuizStep } from '@/lib/quiz-steps';
import { img } from '@/lib/images';

type Step = number | 'lead' | 'loading' | 'result';

/**
 * Kviz o jetri: koraci, bodovanje, forma i ekran sa rezultatom. Isti kviz stoji na dva mesta:
 *
 *   variant="modal"   pop-up na programskoj stranici (components/Quiz.tsx + ModalShell)
 *   variant="inline"  kartica ugrađena u stranicu /kviz-jetra (components/QuizCard.tsx),
 *                     bez dugmeta za zatvaranje i sa uvodnim korakom koji se vidi odmah
 *
 * Razlike su samo u okviru i u tome gde vode dugmad na kraju; pitanja, bodovanje,
 * `/api/quiz-lead` i događaji su isti. `source` ide uz prijavu, da se u Airtable-u i
 * u Telegramu vidi sa koje stranice je lead došao.
 */
export type QuizVariant = 'modal' | 'inline';

const IconX = () => (<svg width="16" height="16" viewBox="0 0 256 256" fill="none" stroke="#3A5139" strokeWidth="20" strokeLinecap="round"><path d="M64,64L192,192 M192,64L64,192" /></svg>);
const IconBack = () => (<svg width="16" height="16" viewBox="0 0 256 256" fill="none" stroke="currentColor" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round"><polyline points="160 208 80 128 160 48" /></svg>);
const IconCheck = ({ stroke = '#FFFFFF' }: { stroke?: string }) => (<svg width="14" height="14" viewBox="0 0 256 256" fill="none" stroke={stroke} strokeWidth="28" strokeLinecap="round" strokeLinejoin="round"><path d="M40,144l56,56L224,72" /></svg>);
const Arrow = ({ color }: { color: string }) => (
  <span className="oq-ar"><svg width="16" height="16" viewBox="0 0 256 256" fill="none" stroke={color} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round"><line x1="64" y1="192" x2="192" y2="64" /><polyline points="88 64 192 64 192 168" /></svg></span>
);

function StepsList({ list, check }: { list: string[]; check?: boolean }) {
  return (
    <ol className={`oq-steps${check ? ' oq-check' : ''}`}>
      {list.map((t, i) => (
        <li key={t}><span className="oq-n">{check ? <IconCheck stroke="#3A5139" /> : i + 1}</span><span>{t}</span></li>
      ))}
    </ol>
  );
}

function Meter({ pos }: { pos: number }) {
  const [left, setLeft] = useState(2);
  useEffect(() => {
    let r2 = 0;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setLeft(pos)); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, [pos]);
  return (
    <div className="oq-meter">
      <div className="oq-track"><span className="oq-dot" style={{ left: `${left.toFixed(1)}%` }} /></div>
      <div className="oq-scale"><span>{SCALE_LOW}</span><span>{SCALE_HIGH}</span></div>
    </div>
  );
}

function Chips({ list }: { list: string[] }) {
  return <div className="oq-chips">{list.map((t) => <span key={t} className="oq-chip">{t}</span>)}</div>;
}

function WhyList({ keys, ans }: { keys: WhyKey[]; ans: Answers }) {
  return (
    <ul className="oq-why">
      {whyItems(keys, ans).map((i) => <li key={i.title}><b>{i.title}</b><span>{i.body}</span></li>)}
    </ul>
  );
}

const Fine = () => <p className="oq-fine">{QUIZ_NOTE}</p>;

export default function QuizFlow({
  variant,
  active,
  titleId,
  cardRef,
  onClose,
  source,
}: {
  variant: QuizVariant;
  /** Da li je kviz na ekranu (modal: otvoren). Kartica u stranici je uvek aktivna. */
  active: boolean;
  /** id naslova koraka; na stranici su dve kartice, pa ne sme da bude isti. */
  titleId: string;
  /** Kartica (modal: i element koji skroluje). */
  cardRef: RefObject<HTMLDivElement | null>;
  onClose?: () => void;
  /** Oznaka izvora prijave, npr. „lp-kviz-jetra“. Bez nje lead ostaje običan „kviz“. */
  source?: string;
}) {
  const modal = variant === 'modal';
  const [step, setStep] = useState<Step>(-1);
  const [ans, setAns] = useState<Answers>({});
  const [lead, setLead] = useState({ name: '', ctry: DEFAULT_ISO, phone: '', email: '', consent: false });
  const [leadErr, setLeadErr] = useState('');
  const [emailed, setEmailed] = useState(false);
  // id prijave iz /api/quiz-lead: ide u Cal.com, da zakazan poziv nađe baš ovu prijavu
  const [leadId, setLeadId] = useState<string | undefined>();
  const saved = useRef(false);
  // prolaz kroz kviz (quiz_sessions): id od klika na „Započni kviz“ i najdalji korak do sada
  const sid = useRef<string | null>(null);
  const reached = useRef(-1);
  const newSession = () => {
    try { sid.current = crypto.randomUUID(); } catch { sid.current = null; }
    reached.current = -1;
  };

  // svaki novi korak (pitanje, kontakt forma, rezultat) ide u bazu, sa odgovorima do tada
  useEffect(() => {
    if (!active || !sid.current) return;
    const idx = typeof step === 'number' ? step : step === 'lead' ? QUIZ_STEP_CONTACT : step === 'result' ? QUIZ_STEP_RESULT : -1;
    if (idx < 0 || idx <= reached.current) return;
    reached.current = idx;
    sendQuizStep(sid.current, idx, ans);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, active]);

  // Država posetioca iz kolačića koji upisuje proxy.ts, da dijaspora ne bira pozivni broj ručno.
  // U modalu se čita pri svakom otvaranju, a kartica u stranici to radi jednom, pri prikazu.
  useEffect(() => {
    if (!active) return;
    // kao u originalu: ako je kviz završen, sledeće otvaranje kreće od početka (samo modal)
    if (modal && (step === 'result' || step === 'loading')) { setStep(-1); setAns({}); setEmailed(false); setLeadId(undefined); saved.current = false; }
    const iso = document.cookie.match(new RegExp(`(?:^|; )${CTRY_COOKIE}=([A-Za-z]{2})`))?.[1];
    if (iso && iso.toUpperCase() !== DEFAULT_ISO) setLead((l) => ({ ...l, ctry: iso.toUpperCase() }));
    if (modal) track('liver_quiz_open');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  // fokus na svakom koraku; modal se vraća i na vrh kartice, a kartica u stranici
  // se primiče samo ako je gornja ivica iznad ekrana (da skrol ne odskače bez potrebe)
  const stepped = useRef(false);
  useEffect(() => {
    const card = cardRef.current; if (!card || !active) return;
    if (modal) card.scrollTop = 0;
    else if (stepped.current) {
      const top = card.getBoundingClientRect().top;
      if (top < 0) window.scrollTo({ top: top + window.scrollY - 24, behavior: 'smooth' });
    }
    stepped.current = true;
    const f = card.querySelector<HTMLElement>('.oq-opt[aria-checked="true"]') || card.querySelector<HTMLElement>('.oq-opt') || card.querySelector<HTMLElement>('[data-oq="start"]') || card.querySelector<HTMLElement>('[data-oq="lead-name"]') || card.querySelector<HTMLElement>('[data-oq="buy"]') || card.querySelector<HTMLElement>('[data-oq="see"]');
    if (f && (typeof step === 'number' || step === 'lead' || step === 'result')) try { f.focus({ preventScroll: true }); } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, active]);

  const restart = () => { newSession(); setAns({}); setStep(0); setEmailed(false); setLeadId(undefined); saved.current = false; };

  const showResult = () => {
    setStep('loading');
    setTimeout(() => {
      setStep('result');
      track('liver_quiz_complete');
    }, 1400);
  };

  const save = () => {
    if (saved.current) return;
    saved.current = true;
    const r = evaluate(ans);
    // Isti id ide u Pixel (eventID) i sa servera u Meta Conversions API: po njemu Meta zna
    // da je to jedna ista prijava, pa je ne broji dvaput. _fbp i _fbc je vezuju za klik na oglas.
    const eventId = newEventId();
    const { fbp, fbc } = metaCookies();
    const body = {
      name: lead.name.trim(),
      phone: fullPhone(dialForCountry(lead.ctry), lead.phone),
      email: lead.email.trim(),
      consent: lead.consent,
      answers: ans,
      readable: readableAnswers(ans),
      score: r.score,
      result: r.result,
      tags: r.tags,
      page: typeof location !== 'undefined' ? location.href : '',
      // Oznaka stranice sa koje je kviz rađen: razdvaja lead sa landinga od leada iz modala.
      source,
      utm: storedUtm(),
      sid: sid.current ?? undefined,
      eventId,
      fbp,
      fbc,
      // Je li posetilac prihvatio kolačiće: server po ovome zna sme li da pošalje prijavu
      // u Meta Conversions API (isto pravilo kao za Pixel).
      metaConsent: readConsent() === 'all',
    };
    fetch('/api/quiz-lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((j) => {
        if (j?.emailed) setEmailed(true);
        if (typeof j?.leadId === 'string') setLeadId(j.leadId);
        // Lead se Meti javlja tek kad je kviz lead stvarno upisan, da u Meti ne stoji
        // prijava koju nemamo u bazi. Server isti događaj šalje i preko Conversions API-ja.
        track('liver_quiz_lead', {}, 'Lead', eventId);
      })
      .catch(() => {});
  };

  const goNext = (s: number) => {
    if (s < Q.length - 1) { setStep(s + 1); return; }
    setStep('lead');
  };

  const choose = (i: number) => {
    if (typeof step !== 'number') return;
    const q = Q[step];
    if (q.type === 'single') {
      setAns((a) => ({ ...a, [q.id]: i }));
      const s = step;
      setTimeout(() => goNext(s), 260);
      return;
    }
    setAns((prev) => {
      let a = ((prev[q.id] as number[]) || []).slice();
      const o = q.opts[i], k = a.indexOf(i);
      if (k > -1) a.splice(k, 1);
      else if (o.none) a = [i];
      else { a = a.filter((j) => !q.opts[j].none); a.push(i); }
      return { ...prev, [q.id]: a };
    });
  };

  const submitLead = (e: React.FormEvent) => {
    e.preventDefault();
    const email = lead.email.trim();
    if (!/^\+?[0-9][0-9 /-]{7,}$/.test(fullPhone(dialForCountry(lead.ctry), lead.phone))) { setLeadErr('Upiši broj telefona, na primer 64 123 4567.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setLeadErr('Upiši ispravnu email adresu.'); return; }
    if (!lead.consent) { setLeadErr('Potrebna je tvoja saglasnost da bih ti poslala rezultat i da bismo mogli da te pozovemo.'); return; }
    setLeadErr('');
    save();
    showResult();
  };

  /**
   * „Pogledaj kako izgleda protokol“ na rezultatu „ok“. U modalu je sekcija „Rešenje“ na istoj
   * stranici, pa se kviz zatvori i skroluje do nje. Na landingu te sekcije nema, pa link vodi
   * na programsku stranicu (ovo je posle ostavljenog kontakta, ne pre kviza).
   */
  const see = (e: React.MouseEvent) => {
    track('liver_quiz_cta', { cta: 'see' });
    if (!modal) return;
    e.preventDefault();
    onClose?.();
    setTimeout(() => {
      const el = document.getElementById('resenje');
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 88, behavior: 'smooth' });
    }, 280);
  };

  const header = (
    <div className="oq-top">
      {(typeof step === 'number' && step > 0) || step === 'lead' ? (
        <button type="button" className="oq-link" onClick={() => setStep(step === 'lead' ? Q.length - 1 : Math.max(0, (step as number) - 1))}><IconBack /><span>Nazad</span></button>
      ) : (
        <span className="oq-brand"><span className="oq-logo" aria-hidden="true" /><span className="oq-brandtxt">Kviz o jetri</span></span>
      )}
      {modal && (
        <button type="button" className="oq-iconbtn" onClick={onClose} aria-label="Zatvori kviz"><IconX /></button>
      )}
    </div>
  );

  let body: React.ReactNode = null;

  if (step === -1) {
    body = (
      <div className="oq-body oq-fade">
        <div className="oq-intro-who">
          <span className="oq-avatar" style={{ position: 'relative' }}>
            <Image src={img('olgica-hero.webp')} alt="" fill sizes="64px" />
          </span>
          <span><span className="oq-who-n" style={{ display: 'block' }}>Olgica Božinović</span><span className="oq-who-t">Health coach, 10+ godina rada sa klijentima</span></span>
        </div>
        <p className="oq-eyebrow">Besplatan kviz</p>
        <h2 className="oq-h" id={titleId}>Da li ti je jetra preopterećena?</h2>
        <p className="oq-p">Odgovori na {Q.length} kratkih pitanja o tome kako se osećaš. Na kraju vidiš svoj rezultat, šta obično stoji iza tvojih simptoma i šta ti predlažem da uradiš.</p>
        <div className="oq-meta"><span className="oq-pill">Traje 2 minuta</span><span className="oq-pill">{Q.length} pitanja</span><span className="oq-pill">Rezultat odmah</span></div>
        <div className="oq-nav" style={{ marginTop: 32 }}>
          <button type="button" className="oq-btn oq-arrow" data-oq="start" onClick={() => { newSession(); setStep(0); track('liver_quiz_start'); }}><span>Započni kviz</span><Arrow color="#FFFFFF" /></button>
        </div>
        <p className="oq-fine">Kviz ne postavlja dijagnozu i ne zamenjuje pregled kod lekara.</p>
      </div>
    );
  } else if (typeof step === 'number') {
    const q = Q[step], a = ans[q.id], multi = q.type === 'multi';
    const pct = Math.round(((step + 1) / Q.length) * 100);
    body = (
      <div className="oq-body">
        <div className="oq-progress"><div className="oq-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></div><span className="oq-count">Pitanje {step + 1} od {Q.length}</span></div>
        <div className="oq-fade" key={step}>
          <h2 className="oq-q" id={titleId}>{q.q}</h2>
          {q.hint && <p className="oq-hint">{q.hint}</p>}
          <div className={`oq-opts${multi ? ' oq-multi' : ''}`} role={multi ? 'group' : 'radiogroup'} aria-labelledby={titleId}>
            {q.opts.map((o, i) => {
              const on = multi ? ((a as number[]) || []).includes(i) : a === i;
              return (
                <button key={o.t} type="button" className="oq-opt" role={multi ? 'checkbox' : 'radio'} aria-checked={on} onClick={() => choose(i)}>
                  <span className="oq-mark" aria-hidden="true"><IconCheck /></span><span>{o.t}</span>
                </button>
              );
            })}
          </div>
          {multi && (
            <div className="oq-nav"><span />
              <button type="button" className="oq-btn oq-arrow" disabled={!((a as number[]) || []).length} onClick={() => goNext(step)}>
                <span>{step === Q.length - 1 ? 'Vidi rezultat' : 'Dalje'}</span><Arrow color="#FFFFFF" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  } else if (step === 'lead') {
    body = (
      <div className="oq-body oq-fade">
        <div className="oq-progress"><div className="oq-bar" aria-hidden="true"><span style={{ width: '100%' }} /></div><span className="oq-count">Još samo ovo</span></div>
        <p className="oq-eyebrow">Tvoj rezultat je spreman</p>
        <h2 className="oq-h" id={titleId}>Gde da ti pošaljem rezultat?</h2>
        <p className="oq-p">Ostavi ime, broj telefona i email i rezultat sa preporukama stiže ti i u inbox, da ga imaš pri ruci.</p>
        <form className="of-form" onSubmit={submitLead} noValidate>
          <label className="of-field">
            <span className="of-label">Ime</span>
            <input className="of-input" data-oq="lead-name" name="name" autoComplete="given-name" value={lead.name} onChange={(e) => setLead({ ...lead, name: e.target.value })} maxLength={80} />
          </label>
          <label className="of-field">
            <span className="of-label">Broj telefona<span className="of-req" aria-hidden="true">*</span></span>
            {/* Pozivni broj je poseban izbornik: na telefonu otvara sistemski birač. */}
            <span className="ap-phone">
              <span className="ap-cc">
                <span className="ap-cc-val" aria-hidden="true">
                  {dialForCountry(lead.ctry)}
                  <svg width="12" height="12" viewBox="0 0 256 256" fill="none" stroke="currentColor" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round"><polyline points="80 104 128 152 176 104" /></svg>
                </span>
                <select className="ap-cc-sel" name="country" autoComplete="tel-country-code" aria-label="Država i pozivni broj" value={lead.ctry} onChange={(e) => setLead({ ...lead, ctry: e.target.value })}>
                  {([['Najčešće', TOP_COUNTRIES], ['Sve države', OTHER_COUNTRIES]] as const).map(([label, list]) => (
                    <optgroup key={label} label={label}>
                      {list.map((c) => <option key={c.iso} value={c.iso}>{c.name} {c.dial}</option>)}
                    </optgroup>
                  ))}
                </select>
              </span>
              <input className="of-input" type="tel" name="phone" inputMode="tel" autoComplete="tel-national" required aria-required="true" placeholder={lead.ctry === 'RS' ? '64 123 4567' : ''} value={lead.phone} onChange={(e) => setLead({ ...lead, phone: e.target.value })} maxLength={32} />
            </span>
          </label>
          <label className="of-field">
            <span className="of-label">Email<span className="of-req" aria-hidden="true">*</span></span>
            <input className="of-input" type="email" name="email" inputMode="email" autoComplete="email" required value={lead.email} onChange={(e) => setLead({ ...lead, email: e.target.value })} maxLength={160} />
          </label>
          <label className="of-check">
            <input type="checkbox" checked={lead.consent} onChange={(e) => setLead({ ...lead, consent: e.target.checked })} />
            <span>Izričito pristajem da Olgica Božinović i {COMPANY.name} uz moje ime, broj telefona i email čuvaju odgovore iz kviza, koji su podaci o zdravlju, da ih Olgica i njen tim vide u evidenciji klijenata (Airtable) i obaveštenjima (Telegram) da bi me pozvali, i da mi pošalju rezultat i savete za ishranu na email. Znam da se ovi podaci čuvaju i kod pružalaca usluga u SAD. Pristanak mogu da povučem i da se odjavim u svakom trenutku na {EMAIL}. <a href="/politika-privatnosti" target="_blank">Politika privatnosti</a></span>
          </label>
          {leadErr && <p className="of-error" role="alert">{leadErr}</p>}
          <div className="oq-nav">
            <span />
            <button type="submit" className="oq-btn oq-arrow"><span>Prikaži rezultat</span><Arrow color="#FFFFFF" /></button>
          </div>
        </form>
      </div>
    );
  } else if (step === 'loading') {
    body = (
      <div className="oq-body"><div className="oq-loading oq-fade"><div className="oq-spin" aria-hidden="true" /><h2 className="oq-q" id={titleId} style={{ marginTop: 28 }}>Analiziram tvoje odgovore…</h2><p className="oq-p" style={{ marginTop: 8 }}>Još samo trenutak.</p></div></div>
    );
  } else {
    const r = evaluate(ans);
    const sent = emailed ? <p className="oq-fine" style={{ marginTop: 12 }}>Rezultat smo ti poslali i na email.</p> : null;
    const again = <div className="oq-end"><button type="button" className="oq-link" onClick={restart}>Uradi kviz ponovo</button></div>;
    /* Zakazivanje poziva: isti Cal.com kalendar koji koristi i prijava (CAL_LINK u lib/content),
       sa unapred upisanim kontaktom iz prethodnog koraka. Bez CAL_LINK-a kalendara nema, pa
       rezultat ne sme da ostane bez ijednog koraka dalje: tada se nudi email. */
    const callBox = (key: ResultKey) => {
      const c = CALL_BOX[key];
      if (!c) return null;
      return (
      <div className="oq-alert">
        <h3 className="oq-sec-h" style={{ fontSize: 22, lineHeight: '28px' }}>{c.h}</h3>
        <p className="oq-p" style={{ marginTop: 8, fontSize: 17, lineHeight: '26px' }}>{c.p}</p>
        {CAL_LINK ? (
          <CalEmbed
            className="oq-cal"
            calLink={CAL_LINK}
            leadId={leadId}
            onBooking={() => track('liver_quiz_booking', {}, 'Schedule')}
            prefill={{ name: lead.name.trim(), email: lead.email.trim(), phone: fullPhone(dialForCountry(lead.ctry), lead.phone) }}
          />
        ) : (
          <p className="oq-p" style={{ marginTop: 16, fontSize: 17, lineHeight: '26px' }}>Piši mi na <a href={`mailto:${EMAIL}`}>{EMAIL}</a> pa da dogovorimo termin.</p>
        )}
      </div>
      );
    };
    let h: React.ReactNode;
    if (r.result === 'likely') {
      h = (<>
        <p className="oq-eyebrow">Tvoj rezultat</p>
        <h2 className="oq-h" id={titleId}>{RESULT_TITLES.likely}</h2>
        <p className="oq-p">{RESULT_INTROS.likely}</p>
        {sent}
        <Meter pos={r.pos} />
        {r.tags.length > 0 && <div className="oq-sec"><h3 className="oq-sec-h">{SECTIONS.symptoms}</h3><Chips list={r.tags} /></div>}
        <div className="oq-sec"><h3 className="oq-sec-h">{SECTIONS.why}</h3><WhyList keys={r.whys} ans={ans} /></div>
        <div className="oq-sec"><h3 className="oq-sec-h">{SECTIONS.tipsLikely}</h3><StepsList list={tipsFor('likely')} />
          <p className="oq-p" style={{ fontSize: 17, lineHeight: '26px' }}>{LIKELY_AFTER_TIPS}</p></div>
        {callBox('likely')}
        <Fine />
        {again}
      </>);
    } else if (r.result === 'ok') {
      h = (<>
        <p className="oq-eyebrow">Tvoj rezultat</p>
        <h2 className="oq-h" id={titleId}>{RESULT_TITLES.ok}</h2>
        <p className="oq-p">{RESULT_INTROS.ok}</p>
        {sent}
        <Meter pos={r.pos} />
        {r.tags.length > 0 && <div className="oq-sec"><h3 className="oq-sec-h">{SECTIONS.watch}</h3><Chips list={r.tags} /><p className="oq-p" style={{ fontSize: 17, lineHeight: '26px' }}>{OK_AFTER_CHIPS}</p></div>}
        <div className="oq-sec"><h3 className="oq-sec-h">{SECTIONS.tipsOk}</h3><StepsList list={tipsFor('ok')} check /></div>
        <div className="oq-alert"><h3 className="oq-sec-h" style={{ fontSize: 22, lineHeight: '28px' }}>{SECTIONS.prevent}</h3><p className="oq-p" style={{ marginTop: 8, fontSize: 17, lineHeight: '26px' }}>{PREVENT_TEXT}</p>
          <div style={{ marginTop: 20 }}><a href={modal ? '#resenje' : `${SITE}/#resenje`} className="oq-btn oq-ghost" data-oq="see" onClick={see}>{PREVENT_BTN}</a></div></div>
        {callBox('ok')}
        <Fine />
        {again}
      </>);
    } else if (r.result === 'doctor') {
      h = (<>
        <p className="oq-eyebrow">Tvoj rezultat</p>
        <h2 className="oq-h" id={titleId}>{RESULT_TITLES.doctor}</h2>
        <p className="oq-p">{RESULT_INTROS.doctor}</p>
        <div className="oq-alert"><h3 className="oq-sec-h" style={{ fontSize: 22, lineHeight: '28px' }}>{SECTIONS.doctorWhat}</h3><StepsList list={tipsFor('doctor')} /></div>
        {callBox('doctor')}
        {again}
      </>);
    } else {
      h = (<>
        <p className="oq-eyebrow">Tvoj rezultat</p>
        <h2 className="oq-h" id={titleId}>{RESULT_TITLES.pregnant}</h2>
        <p className="oq-p">{RESULT_INTROS.pregnant}</p>
        <div className="oq-sec"><StepsList list={tipsFor('pregnant')} check /></div>
        <p className="oq-p" style={{ fontSize: 17, lineHeight: '26px' }}>{PREGNANT_AFTER}</p>
        {modal ? <div className="oq-end"><button type="button" className="oq-btn" onClick={onClose}>Zatvori</button></div> : again}
      </>);
    }
    body = <div className="oq-body oq-fade">{h}</div>;
  }

  return (<>{header}{body}</>);
}
