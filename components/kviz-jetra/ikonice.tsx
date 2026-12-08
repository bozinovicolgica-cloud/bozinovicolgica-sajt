/**
 * Ručno crtane brend ikonice za landing „Kviz o jetri" (03-ikonice/brend-rucno-crtane).
 * Linije su blago neravne, mreža 256 × 256, bez popune, zaobljeni krajevi, boja `currentColor`.
 * Namerno nisu iz gotovog seta (Lucide, Heroicons): razlika u stilu se odmah vidi.
 * Kviz kartica ima svoje, geometrijske ikonice (components/QuizFlow.tsx), kao i na sajtu.
 */
const BASE = {
  viewBox: '0 0 256 256',
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

/** Strelica nadole: dugme „Besplatan kviz" u headeru. */
export const StrelicaDole = ({ size = 16 }: { size?: number }) => (
  <svg {...BASE} width={size} height={size} strokeWidth={16}>
    <path d="M128 42C126 100 130 160 128 212 M58 146C82 168 106 192 128 214C150 192 174 170 198 148" />
  </svg>
);

/** Strelica gore-desno: belo dugme „Započni kviz" u zelenoj sekciji. */
export const StrelicaGoreDesno = ({ size = 16 }: { size?: number }) => (
  <svg {...BASE} width={size} height={size} strokeWidth={14}>
    <path d="M66 190C106 152 148 110 188 68 M90 66C124 62 158 65 190 66C193 100 191 134 189 166" />
  </svg>
);

/** Epruveta: Inženjer biotehnologije. */
export const Epruveta = ({ size = 26 }: { size?: number }) => (
  <svg {...BASE} width={size} height={size} strokeWidth={14}>
    <path d="M100 40C118 38 138 38 156 40 M112 42C112 70 112 92 110 112C92 142 72 172 56 200C52 212 60 220 72 220C110 222 150 222 186 220C198 220 204 210 198 198C184 170 164 142 146 112C144 92 144 70 144 42 M84 164C112 160 146 166 174 162" />
  </svg>
);

/** Oblak razgovora: sertifikovani coach. */
export const Razgovor = ({ size = 26 }: { size?: number }) => (
  <svg {...BASE} width={size} height={size} strokeWidth={14}>
    <path d="M44 64C98 60 158 62 212 66C216 98 216 128 212 158C180 162 148 162 116 160C98 178 80 192 60 204C64 188 68 172 70 158C60 158 50 158 44 156C40 126 40 94 44 64 M84 104C110 102 140 104 168 102 M84 130C102 128 122 130 140 128" />
  </svg>
);

/** Puls: edukacija za ishranu sportista. */
export const Puls = ({ size = 26 }: { size?: number }) => (
  <svg {...BASE} width={size} height={size} strokeWidth={14}>
    <path d="M36 134C60 132 80 134 96 132C104 112 110 94 118 76C128 112 138 152 148 188C156 166 164 146 172 128C186 130 204 130 222 128" />
  </svg>
);

/** Kapsula: srednja farmaceutska škola. */
export const Kapsula = ({ size = 26 }: { size?: number }) => (
  <svg {...BASE} width={size} height={size} strokeWidth={14}>
    <path d="M80 182C58 160 58 128 80 106C102 84 126 60 150 38C172 18 202 18 222 38C242 58 242 88 222 110C198 134 174 158 150 182C128 202 100 202 80 182Z M112 72C134 96 156 118 180 140" />
  </svg>
);

/**
 * Listić u kamel boji (#B8895A), ukras ispred naslova „Obrazovanje".
 * Kamel boja ide samo na listić, nikad na tekst.
 */
export const List = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" style={{ flex: 'none' }}>
    <g transform="rotate(35 50 50)">
      <path d="M50 4 C80 24 84 76 50 96 C16 76 20 24 50 4 Z" fill="#B8895A" />
      <path d="M50 18 C53 45 52 70 50 88" stroke="#FBF8F3" strokeWidth="6" fill="none" strokeLinecap="round" />
    </g>
  </svg>
);
