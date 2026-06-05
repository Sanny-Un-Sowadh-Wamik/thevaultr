// Lightweight currency + language layer. Module-level "active" state is updated
// by the store whenever settings change; components re-render via the store and
// re-read these formatters. Keeps call sites (fmt / t) simple.

export interface Currency {
  code: string;
  symbol: string;
  rate: number; // multiplier from the AUD-denominated seed data
  locale: string;
  noCents?: boolean;
}

export const CURRENCIES: Record<string, Currency> = {
  AUD: { code: 'AUD', symbol: '$', rate: 1, locale: 'en-AU' },
  USD: { code: 'USD', symbol: '$', rate: 0.66, locale: 'en-US' },
  EUR: { code: 'EUR', symbol: '€', rate: 0.61, locale: 'de-DE' },
  GBP: { code: 'GBP', symbol: '£', rate: 0.52, locale: 'en-GB' },
  INR: { code: 'INR', symbol: '₹', rate: 55, locale: 'en-IN' },
  JPY: { code: 'JPY', symbol: '¥', rate: 100, locale: 'ja-JP', noCents: true },
};

export const CURRENCY_CODES = Object.keys(CURRENCIES);

let active: Currency = CURRENCIES.AUD;
export function setCurrency(code: string) {
  active = CURRENCIES[code] ?? CURRENCIES.AUD;
}
export function currentCurrency() {
  return active;
}

/** Format an AUD-denominated amount into the active currency. */
export function money(n: number, opts: { cents?: boolean; sign?: boolean } = {}) {
  const { sign = false } = opts;
  const cents = opts.cents && !active.noCents;
  const value = Math.abs(n) * active.rate;
  const body = value.toLocaleString(active.locale, {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });
  const s = sign ? (n < 0 ? '-' : '+') : n < 0 ? '-' : '';
  return `${s}${active.symbol}${body}`;
}

/* ----------------------------------------------- language */
export type Lang = 'en' | 'es' | 'fr' | 'hi';
export const LANGUAGES: { code: Lang; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'hi', label: 'हिन्दी' },
];

let lang: Lang = 'en';
export function setLang(code: string) {
  lang = (LANGUAGES.some((l) => l.code === code) ? code : 'en') as Lang;
}
export function currentLang() {
  return lang;
}

type Dict = Record<string, [string, string, string]>; // [es, fr, hi]; en is the key-default
const STR: Dict = {
  'Good morning': ['Buenos días', 'Bonjour', 'सुप्रभात'],
  'Total balance': ['Saldo total', 'Solde total', 'कुल शेष'],
  Income: ['Ingresos', 'Revenu', 'आय'],
  Expense: ['Gastos', 'Dépense', 'व्यय'],
  'Spending overview': ['Resumen de gastos', 'Aperçu des dépenses', 'खर्च अवलोकन'],
  'AI recommendations': ['Recomendaciones IA', 'Recommandations IA', 'एआई सिफ़ारिशें'],
  'This month': ['Este mes', 'Ce mois', 'इस महीने'],
  Home: ['Inicio', 'Accueil', 'होम'],
  Spend: ['Gastos', 'Dépenses', 'खर्च'],
  Bills: ['Facturas', 'Factures', 'बिल'],
  Rewards: ['Premios', 'Récompenses', 'इनाम'],
  Coach: ['Asesor', 'Coach', 'कोच'],
  Transactions: ['Transacciones', 'Transactions', 'लेन-देन'],
  Deals: ['Ofertas', 'Offres', 'डील'],
  Earn: ['Gana', 'Gagner', 'कमाएँ'],
  Settings: ['Ajustes', 'Paramètres', 'सेटिंग्स'],
  Account: ['Cuenta', 'Compte', 'खाता'],
  Preferences: ['Preferencias', 'Préférences', 'प्राथमिकताएँ'],
  Currency: ['Moneda', 'Devise', 'मुद्रा'],
  Language: ['Idioma', 'Langue', 'भाषा'],
  'Dark mode': ['Modo oscuro', 'Mode sombre', 'डार्क मोड'],
  'Log out': ['Cerrar sesión', 'Déconnexion', 'लॉग आउट'],
  'Security & Privacy': ['Seguridad y privacidad', 'Sécurité et confidentialité', 'सुरक्षा और गोपनीयता'],
  Notifications: ['Notificaciones', 'Notifications', 'सूचनाएँ'],
  'See all': ['Ver todo', 'Voir tout', 'सभी देखें'],
  'coins available': ['monedas disponibles', 'pièces disponibles', 'सिक्के उपलब्ध'],
  'Watch ad': ['Ver anuncio', 'Voir la pub', 'विज्ञापन देखें'],
  'Ask about your spending…': ['Pregunta sobre tus gastos…', 'Posez une question sur vos dépenses…', 'अपने खर्च के बारे में पूछें…'],
};

export function t(key: string): string {
  if (lang === 'en') return key;
  const row = STR[key];
  if (!row) return key;
  const idx = { es: 0, fr: 1, hi: 2 }[lang];
  return row[idx] || key;
}
