/**
 * Podaci o sajtu i o Olgici na jednom mestu: koriste ih schema.org (JSON-LD),
 * stranica „O meni“, llms.txt i sitemap.
 */
import { img } from './images';

export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
/** Poddomen sa protokolom ishrane (app/(protokol), vidi proxy.ts). */
export const PROTOKOL_SITE = (process.env.NEXT_PUBLIC_PROTOKOL_URL || 'https://protokol.bozinovicolgica.rs').replace(/\/$/, '');
/** Poddomen sa kvizom o jetri: jedna jedina stranica, app/(jetra)/kviz-jetra (vidi proxy.ts). */
export const KVIZ_SITE = (process.env.NEXT_PUBLIC_KVIZ_URL || 'https://kviz.bozinovicolgica.rs').replace(/\/$/, '');
export const SITE_NAME = 'Olgica Božinović';
export const SITE_TAGLINE = 'Programi zdravlja, ishrana i suplementacija';

/** Pravni naziv firme za schema.org (prodavac). */
export const LEGAL_NAME = (process.env.NEXT_PUBLIC_LEGAL_NAME || 'OB METHOD PUT ZDRAVLJA LLC').trim();

/** Javni kontakt email (jedini koji se prikazuje na sajtu). */
export const EMAIL = 'info@bozinovicolgica.rs';

/** Firma koja prodaje (Uslovi kupovine, Politika privatnosti, schema.org). */
export const COMPANY = {
  name: LEGAL_NAME,
  email: EMAIL,
  street: '30 N Gould St, Ste N',
  city: 'Sheridan',
  region: 'WY',
  zip: '82801',
  country: 'US',
  addressLine: '30 N Gould St, Ste N, Sheridan, WY 82801, SAD',
  /** Registar u kome je LLC upisan i broj (Zakon o elektronskoj trgovini). */
  registry: 'Wyoming Secretary of State, SAD',
  registrationNumber: '[broj registracije LLC-a]',
  phone: '[telefon za kupce]',
  /** Predstavnik u Srbiji po čl. 44 ZZPL (pismeno određen). */
  representative: '[naziv i adresa predstavnika u Srbiji]',
};

export const SOCIAL = {
  instagram: 'https://www.instagram.com/bozinovic.olgica/',
  tiktok: 'https://www.tiktok.com/@bozinovic.olgica',
  youtube: 'https://www.youtube.com/@bozinovic.olgica',
  facebook: 'https://www.facebook.com/olgica.bozinovic',
};

export const ID = {
  person: `${SITE}/#olgica`,
  org: `${SITE}/#organizacija`,
  website: `${SITE}/#sajt`,
  product: `${SITE}/#protokol`,
};

export const person = {
  name: 'Olgica Božinović',
  jobTitle: 'Savetnica za ishranu i suplementaciju',
  shortBio: 'Inženjer biotehnologije, savetnica za ishranu i suplementaciju i sertifikovani coach. Kroz programe ishrane vodi ljude koji se bore sa nadutošću, umorom, problemima sa kožom i tromom jetrom.',
  photo: img('olgica-o-meni.webp'),
  education: [
    { name: 'Tehnološki fakultet u Beogradu', what: 'Inženjer biotehnologije', type: 'CollegeOrUniversity' },
    { name: 'Srednja farmaceutska škola', what: '', type: 'HighSchool' },
  ],
  credentials: [
    { name: 'Sertifikovani coach', by: 'Coaching akademija', year: '2022' },
    { name: 'Edukacija za ishranu i suplementaciju sportista', by: 'Fakultet sporta i fizičkog vaspitanja (DIF), Novi Sad', year: '' },
  ],
  knowsAbout: ['zdravlje jetre', 'čišćenje jetre', 'masna jetra', 'ishrana', 'suplementacija', 'nadutost i varenje', 'ishrana sportista', 'ishrana dece'],
};
