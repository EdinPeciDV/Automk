/**
 * The ONE configuration object of the public site.
 * Contact data, hours, brand/scene assets, hero/intro video flags, finance and
 * trade-in defaults, inventory, API and dev options all live here.
 *
 * Values marked PLACEHOLDER are not confirmed yet; empty strings hide the
 * related UI (a social icon or contact row with an empty value is never rendered).
 * Never put a secret here or in a VITE_* variable: everything ships to the browser.
 */
const env = (typeof import.meta !== 'undefined' && import.meta.env) || {};

const isDev = Boolean(env.DEV);
const SITE_URL_DEFAULT = 'https://automk-three.vercel.app';

export const CONFIG = {
  brand: {
    name: 'AUTO MK',                          // logo / big display uses
    nameText: 'Auto MK',                      // running text and WhatsApp messages
    logoRound: '/brand/automk-logo-round.png' // favicon, Open Graph, JSON-LD logo
    // The inline header/intro logo is src/assets/brand/automk-logo.svg (Logo.jsx)
  },

  contact: {
    phones: [
      { tel: '+38345777776', display: '045 777 776', intl: '+383 45 777 776' },
      { tel: '+38346667666', display: '046 667 666', intl: '+383 46 667 666' }
    ],
    // CONFIRM which number has WhatsApp/Viber
    whatsapp: '+38345777776',
    // CONFIRM which number has WhatsApp/Viber
    viber: '+38345777776',
    email: '',                                // PLACEHOLDER: showroom e-mail address
    address: '',                              // PLACEHOLDER: showroom street address, city
    coordinates: { lat: null, lng: null },    // PLACEHOLDER: showroom coordinates (Get directions)
    mapsUrl: ''                               // PLACEHOLDER: Google Maps place URL (optional; built from coordinates when empty)
  },

  social: {
    instagram: 'https://www.instagram.com/automk.ks/',
    facebook: '',                             // PLACEHOLDER
    tiktok: ''                                // PLACEHOLDER
  },

  /* Opening hours, evaluated in Europe/Belgrade time. Day keys: 0 = Sunday … 6 = Saturday.
   * PLACEHOLDER: the real hours are not confirmed yet. An empty array = closed that day. */
  hours: {
    timezone: 'Europe/Belgrade',
    days: {
      1: [['09:00', '19:00']],
      2: [['09:00', '19:00']],
      3: [['09:00', '19:00']],
      4: [['09:00', '19:00']],
      5: [['09:00', '19:00']],
      6: [['10:00', '17:00']],
      0: []
    }
  },

  foundedYear: null,                          // PLACEHOLDER: founding year (About page shows it only when set)

  scene: {
    /* phone (<744px): full-screen photo */
    phone: { src: '/showroom/showroom-urus-black-front.jpg', position: '70% 50%' },
    /* tablet/desktop (≥744px): the fixed-size car layer inside the animated atmosphere */
    car: {
      src: '/showroom/showroom-urus-black-front.jpg',
      /* points of interest as fractions of the photo, for glints and the sign glow */
      headlights: [[0.215, 0.53], [0.83, 0.52]],
      sign: [0.79, 0.055]
    },
    /* optional AI-outpainted wide still, base layer at ≥1440px; never requested when disabled */
    wide: { enabled: false, src: '/showroom/showroom-wide-21x9.jpg' }
  },

  heroVideo: {
    enabled: false,                           // set to true once tools/encode-hero.ps1 produced the files
    desktop: {
      webm: '/videos/urus-hero-desktop.webm',
      mp4: '/videos/urus-hero-desktop.mp4',
      poster: '/images/urus-hero-desktop.webp'
    },
    mobile: {
      webm: '/videos/urus-hero-mobile.webm',
      mp4: '/videos/urus-hero-mobile.mp4',
      poster: '/images/urus-hero-mobile.webp'
    }
  },

  intro: {
    darkMs: 700,                              // logo fade-out (400ms) + pure black hold
    video: {
      enabled: false,
      desktop: '/videos/automk-intro-16x9.mp4',
      phone: '/videos/automk-intro-9x16.mp4'
    }
  },

  /* PLACEHOLDER: finance defaults — confirm with the financing partner */
  finance: {
    defaultApr: 6.9,
    defaultDownPct: 20,
    defaultMonths: 60,
    defaultPrice: 50000,
    minPrice: 5000,
    maxPrice: 600000
  },

  tradeIn: {
    enabled: true,                            // PLACEHOLDER: confirm that trade-ins are accepted
    minValue: 1500,                           // PLACEHOLDER
    /* PLACEHOLDER: indicative base value of a 0-year-old car per segment (EUR) */
    baseValues: { economy: 18000, premium: 42000, luxury: 85000, exotic: 190000 },
    /* brand → segment; 'Other' falls back to economy */
    segments: {
      'Alfa Romeo': 'premium', 'Aston Martin': 'exotic', 'Audi': 'premium', 'Bentley': 'luxury',
      'BMW': 'premium', 'Chevrolet': 'economy', 'Citroën': 'economy', 'Cupra': 'economy',
      'Dacia': 'economy', 'Ferrari': 'exotic', 'Fiat': 'economy', 'Ford': 'economy',
      'Honda': 'economy', 'Hyundai': 'economy', 'Jaguar': 'premium', 'Jeep': 'economy',
      'Kia': 'economy', 'Lamborghini': 'exotic', 'Land Rover': 'luxury', 'Lexus': 'premium',
      'Maserati': 'luxury', 'Mazda': 'economy', 'McLaren': 'exotic', 'Mercedes-Benz': 'premium',
      'Mini': 'economy', 'Mitsubishi': 'economy', 'Nissan': 'economy', 'Opel': 'economy',
      'Peugeot': 'economy', 'Porsche': 'luxury', 'Renault': 'economy', 'Rolls-Royce': 'exotic',
      'Seat': 'economy', 'Škoda': 'economy', 'Suzuki': 'economy', 'Tesla': 'premium',
      'Toyota': 'economy', 'Volkswagen': 'economy', 'Volvo': 'premium'
    }
  },

  inventory: { pageSize: 24 },

  api: {
    baseUrl: (env.VITE_API_URL || '/api').replace(/\/+$/, ''),
    timeoutMs: 12000
  },

  /* presentation build: bundled snapshot instead of the API (npm run build:demo) */
  demo: env.VITE_DEMO_DATA === '1',

  siteUrl: ((isDev || env.VITE_DEMO_DATA === '1') && typeof location !== 'undefined')
    ? location.origin
    : (env.VITE_SITE_URL || SITE_URL_DEFAULT).replace(/\/+$/, ''),

  dev: {
    now: env.VITE_DEV_NOW || ''               // ISO timestamp overriding "now" for QA; empty in production
  }
};

/** "now" for isNew / active-offer checks (CONFIG.dev.now overrides it in QA). */
export function getNow() {
  if (CONFIG.dev.now) {
    const t = Date.parse(CONFIG.dev.now);
    if (Number.isFinite(t)) return t;
  }
  return Date.now();
}
