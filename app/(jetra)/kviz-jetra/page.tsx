import type { Metadata } from 'next';
import Image from 'next/image';
import Footer from '@/components/Footer';
import QuizCard from '@/components/QuizCard';
import UtmCapture from '@/components/UtmCapture';
import Reveal from '@/components/kviz-jetra/Reveal';
import { Epruveta, Kapsula, List, Puls, Razgovor, StrelicaDole, StrelicaGoreDesno } from '@/components/kviz-jetra/ikonice';
import { TESTIMONIAL_NOTE } from '@/lib/legal';
import { img, imgT } from '@/lib/images';
import { KVIZ_SITE, SITE } from '@/lib/site';
import './kviz-jetra.css';

/**
 * Landing „Kviz o jetri": jedini cilj je da posetilac uradi kviz i ostavi ime, telefon i email
 * (ulaz u email marketing). Saobraćaj dolazi sa Instagrama, TikToka i iz oglasa, najviše sa
 * telefona, pa stranica nema meni ni linkove na druge stranice; samo kviz i sekcije koje
 * objašnjavaju zašto vredi da se uradi.
 *
 * Kviz je isti kao na programskoj stranici (components/QuizFlow.tsx), samo nije modal: kartica
 * je ugrađena u stranicu na dva mesta (heroj i završna sekcija) i uvodni korak se vidi odmah.
 * Footer, cookie banner, fontovi i Meta Pixel dolaze iz app/(jetra)/layout.tsx.
 *
 * Javna adresa je koren poddomena kviz.bozinovicolgica.rs; /kviz-jetra je samo interna putanja
 * na koju proxy.ts prepisuje zahtev, pa su i canonical i sitemap na "/" tog poddomena.
 */
const TITLE = 'Da li ti je jetra preopterećena? Besplatan kviz | Olgica Božinović';
const DESC = 'Odgovori na 11 kratkih pitanja za 2 minuta. Vidiš svoj rezultat, šta obično stoji iza simptoma i prve promene u ishrani. Rezultat stiže i na email.';
const OG = imgT('olgica-hero.webp', 'c_fill,g_face,w_1200,h_630,b_rgb:FBF8F3,f_jpg,q_85');

export const metadata: Metadata = {
  metadataBase: new URL(KVIZ_SITE),
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'sr_RS',
    siteName: 'Olgica Božinović',
    url: '/',
    title: 'Da li ti je jetra preopterećena? Besplatan kviz',
    description: DESC,
    images: [{ url: OG, width: 1200, height: 630, alt: 'Olgica Božinović, health coach' }],
  },
  twitter: { card: 'summary_large_image', title: 'Da li ti je jetra preopterećena? Besplatan kviz', description: DESC, images: [OG] },
  robots: { index: true, follow: true },
};

/** Tri stvari koje posetilac dobija na kraju kviza (zelena sekcija). */
const DOBIJAS = [
  {
    n: '01',
    h: 'Svoj rezultat, odmah',
    p: 'Vidiš gde si na skali, od malo do mnogo znakova preopterećenja. Isti rezultat stiže ti i na email, da ga imaš pri ruci.',
  },
  {
    n: '02',
    h: 'Šta stoji iza tvojih simptoma',
    p: 'Za simptome koje označiš dobiješ kratko objašnjenje. Na primer, zašto ti se stomak naduje posle masnijeg obroka ili zašto se budiš umorna iako si spavala dovoljno.',
  },
  {
    n: '03',
    h: 'Prve korake',
    p: 'Nekoliko promena u ishrani koje možeš da uvedeš već sutra. Ako želiš da čuješ šta baš tebi treba, zakaži kratak poziv od 10 minuta sa mnom.',
  },
];

/** Obrazovanje, sa ručno crtanim ikonicama (03-ikonice/brend-rucno-crtane). */
const OBRAZOVANJE = [
  { ico: <Epruveta />, what: 'Inženjer biotehnologije', where: 'Tehnološki fakultet Beograd' },
  { ico: <Razgovor />, what: 'Sertifikovani coach, Coaching akademija 2022' },
  { ico: <Puls />, what: 'Edukacija za ishranu sportista, DIF Novi Sad' },
  { ico: <Kapsula />, what: 'Srednja farmaceutska škola' },
];

const CITATI = [
  '„Imam energije više, ne spava mi se. Spavam sad po 6 sati i super ustajem.“',
  '„Osećam se jako sito, često idem u toalet, što pre nisam. Kako legnem, tako zaspim. Kada ručam, ne osećam pospanost.“',
  '„Creva su proradila. Što se toga tiče, mnogo je bolje, ima redovnu stolicu.“',
];

/** Screenshoti poruka: 1 i 2 u levoj koloni, 3 u desnoj, spuštena niže. */
const Shot = ({ n, w, h }: { n: string; w: number; h: number }) => (
  <div className="lpk-shot">
    <Image src={img(`poruka-klijenta-${n}.webp`)} alt="" width={w} height={h} quality={90} loading="lazy" sizes="(max-width: 819px) 46vw, 250px" />
  </div>
);

export default function Page() {
  return (
    <div className="lpk">
      <UtmCapture />

      {/* ---------- 01 Hero ---------- */}
      <section id="vrh" data-screen-label="01 Hero" className="lpk-hero">
        <div aria-hidden="true" className="lpk-blob lpk-blob--a" />
        <div aria-hidden="true" className="lpk-blob lpk-blob--b" />

        <header className="lpk-hdr">
          <a href="#vrh" aria-label="Olgica Božinović" className="lpk-brand">
            <span aria-hidden="true" className="lpk-logo" />
            <span className="lpk-brand__txt">
              <span className="lpk-brand__name">Olgica Božinović</span>
              <span className="lpk-brand__role">HEALTH COACH</span>
            </span>
          </a>
          <a href="#kviz" className="lpk-hdr__cta">
            <span>Besplatan kviz</span>
            <StrelicaDole />
          </a>
        </header>

        <div className="lpk-wrap lpk-hero__inner">
          <div className="lpk-hero__txt">
            <h1 className="lpk-h1">Proveri za 2 minuta da li ti je <em>jetra</em> preopterećena</h1>
            <p className="lpk-p lpk-hero__p">Stomak nadut posle jela, umor posle ručka, koža koja se buni, san posle kog se budiš umorna. Ako se prepoznaješ bar u nečemu od ovoga, odgovori na 11 kratkih pitanja.</p>
            <p className="lpk-p lpk-hero__p">Na kraju vidiš koliko znakova preopterećene jetre prepoznaješ kod sebe i šta možeš da promeniš u ishrani već od sutra. Rezultat stiže i na tvoj email.</p>
          </div>
          <div id="kviz" className="lpk-hero__card">
            <QuizCard />
          </div>
        </div>
      </section>

      {/* ---------- 02 Šta dobijaš na kraju kviza ---------- */}
      <section data-screen-label="02 Šta dobijaš" className="lpk-sec lpk-sec--green">
        <div className="lpk-wrap">
          <Reveal className="lpk-get__head">
            <h2 className="lpk-h2 lpk-h2--white">Šta dobijaš na kraju kviza</h2>
            <p className="lpk-p lpk-get__intro">Odgovaraš na 11 kratkih pitanja. Posle poslednjeg, odmah dobijaš ovo:</p>
          </Reveal>

          <div className="lpk-get__grid">
            {DOBIJAS.map((d, i) => (
              <Reveal key={d.n} className="lpk-get__col" delay={120 + i * 120}>
                <div aria-hidden="true" className="lpk-get__numBox"><div className="lpk-get__num">{d.n}</div></div>
                <h3 className="lpk-get__h3">{d.h}</h3>
                <p className="lpk-get__desc">{d.p}</p>
              </Reveal>
            ))}
          </div>

          <Reveal className="lpk-get__foot" delay={120}>
            <p className="lpk-get__note">Kviz je besplatan i ne obavezuje te ni na šta.</p>
            <a href="#kviz" className="lpk-btn lpk-btn--white lpk-get__btn">
              <span>Započni kviz</span>
              <span aria-hidden="true" className="lpk-btn__ar"><StrelicaGoreDesno /></span>
            </a>
          </Reveal>
        </div>
      </section>

      {/* ---------- 03 O meni ---------- */}
      <section id="o-meni" data-screen-label="03 O meni" className="lpk-sec">
        <div className="lpk-wrap lpk-about">
          <Reveal className="lpk-about__media">
            <Image
              src={img('olgica-o-meni.webp')}
              alt="Olgica Božinović"
              width={1100}
              height={1650}
              quality={80}
              loading="lazy"
              sizes="(max-width: 819px) 100vw, 480px"
              className="lpk-about__img"
            />
            <div className="lpk-stats">
              <div className="lpk-stat"><span className="lpk-stat__n">10</span><span className="lpk-stat__l">godina rada</span></div>
              <div className="lpk-stat"><span className="lpk-stat__n">4</span><span className="lpk-stat__l">škole i edukacije</span></div>
              <div className="lpk-stat"><span className="lpk-stat__n">100+</span><span className="lpk-stat__l">klijenata</span></div>
            </div>
          </Reveal>

          <Reveal className="lpk-about__txt" delay={120}>
            <p className="lpk-over">O MENI</p>
            <h2 className="lpk-h2 lpk-about__h2">Zdravo, ja sam <em>Olgica</em></h2>
            <p className="lpk-over lpk-over--soft lpk-about__role">SAVETNICA ZA ISHRANU I SUPLEMENTACIJU</p>
            <p className="lpk-about__p">Godinama sam se borila sa vrtoglavicom i lošim varenjem. Niko mi nije rekao da u pozadini može da stoji troma jetra. Kada sam počela da čistim telo od teških metala i da jačam imunitet, telo je počelo da sarađuje. Tada sam odlučila da pomažem ljudima koji se bore sa sličnim simptomima.</p>
            <div aria-hidden="true" className="lpk-rule" />
            <p className="lpk-edu__h"><List /><span>Obrazovanje</span></p>
            <div className="lpk-edu">
              {OBRAZOVANJE.map((e) => (
                <div key={e.what} className="lpk-edu__item">
                  <span className="lpk-edu__ico">{e.ico}</span>
                  {e.where ? (
                    <span><span className="lpk-edu__what">{e.what}</span><span className="lpk-edu__where">{e.where}</span></span>
                  ) : (
                    <span className="lpk-edu__one">{e.what}</span>
                  )}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- 04 Iskustva ---------- */}
      <section id="rezultati" data-screen-label="04 Iskustva" className="lpk-sec lpk-sec--warm">
        <div className="lpk-wrap lpk-test">
          <Reveal className="lpk-test__txt">
            <h2 className="lpk-h2">Šta kažu ljudi koji su prošli protokol</h2>
            <div className="lpk-quotes">
              {CITATI.map((c) => <blockquote key={c} className="lpk-quote">{c}</blockquote>)}
            </div>
            <p className="lpk-test__note">{TESTIMONIAL_NOTE}</p>
          </Reveal>

          {/* Tekst poruka je već u citatima levo, pa pojedinačne slike imaju prazan alt,
              a cela grupa je za čitač ekrana jedna stavka: „Poruke klijenata". */}
          <Reveal className="lpk-shots" delay={120} role="img" label="Poruke klijenata">
            <div className="lpk-shots__col">
              <Shot n="01" w={392} h={529} />
              <Shot n="02" w={399} h={405} />
            </div>
            <div className="lpk-shots__late">
              <Shot n="03" w={382} h={553} />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- 05 Završni poziv ---------- */}
      <section data-screen-label="05 Završni poziv" className="lpk-sec lpk-sec--green">
        <div className="lpk-wrap lpk-final">
          <Reveal className="lpk-final__txt">
            <p className="lpk-over lpk-over--green">BESPLATAN KVIZ</p>
            <h2 className="lpk-h2 lpk-h2--white lpk-final__h2">Za 2 minuta saznaćeš odakle da kreneš</h2>
            <p className="lpk-p lpk-final__p">Odgovori na pitanja dok ti je ovo u glavi. Rezultat vidiš odmah, dobiješ ga i na email, a uz njega i prve promene u ishrani koje možeš odmah da probaš.</p>
            <p className="lpk-final__fine">Kviz ne postavlja dijagnozu i ne zamenjuje pregled kod lekara.</p>
          </Reveal>
          {/* Ista kartica kao u heroju; dve kartice rade nezavisno jedna od druge. */}
          <div className="lpk-final__card">
            <QuizCard />
          </div>
        </div>
      </section>

      <Footer base={SITE} />
    </div>
  );
}
