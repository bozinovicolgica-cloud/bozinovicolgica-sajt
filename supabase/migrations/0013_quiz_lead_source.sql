-- Oznaka stranice sa koje je kviz rađen, da se lead sa landinga „Kviz o jetri" (/kviz-jetra)
-- razlikuje od leada iz modala na programskoj stranici:
--   'kviz'           modal na program.bozinovicolgica.rs
--   'lp-kviz-jetra'  kartica na landingu /kviz-jetra
-- Prijava sa telefonom nosi istu oznaku i u lp_leads.form_location (kolona već postoji),
-- a odatle ide u Airtable „Protokol prijave“ (Izvor, Forma) i u Telegram alarm.
-- PUSTITI PRE deploya koda koji je upisuje; i bez nje prijava prolazi (ruta tada upisuje
-- lead bez ove kolone, vidi insertLead u app/api/quiz-lead/route.ts).
-- Pokreni jednom u Supabase SQL Editoru.

alter table public.quiz_leads add column if not exists source text;

create index if not exists quiz_leads_source_idx on public.quiz_leads (source) where source is not null;
