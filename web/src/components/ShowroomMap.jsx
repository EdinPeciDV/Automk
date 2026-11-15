import { useI18n } from '../i18n/I18nProvider.jsx';

/**
 * Stylised dark map (inline SVG, no API key, no external tiles). Decorative
 * streets around a pin; the real location is reached through "Get directions".
 */
export default function ShowroomMap({ className = '' }) {
  const { t } = useI18n();
  return (
    <svg viewBox="0 0 600 360" role="img" aria-label={t('contactPage.mapLabel')} className={`block h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
      <rect width="600" height="360" fill="#0d0d0f" />
      <g stroke="#1d1d21" strokeWidth="1">
        {Array.from({ length: 16 }, (_, i) => <line key={'v' + i} x1={i * 40} y1="0" x2={i * 40 - 60} y2="360" />)}
        {Array.from({ length: 10 }, (_, i) => <line key={'h' + i} x1="0" y1={i * 40} x2="600" y2={i * 40 + 30} />)}
      </g>
      <path d="M-20 250 C80 230 140 280 230 262 S380 200 470 222 S580 260 640 240" fill="none" stroke="#141c24" strokeWidth="26" />
      <g fill="none" stroke="#2a2a30" strokeLinecap="round">
        <path d="M0 120 C120 110 220 150 300 180 S480 230 600 210" strokeWidth="9" />
        <path d="M120 0 C150 90 210 170 300 180 S380 300 420 360" strokeWidth="7" />
        <path d="M600 60 C500 90 420 120 360 150" strokeWidth="5" />
        <path d="M40 360 C80 300 120 260 200 230" strokeWidth="5" />
      </g>
      <g fill="none" stroke="#3a3a42" strokeLinecap="round">
        <path d="M0 120 C120 110 220 150 300 180 S480 230 600 210" strokeWidth="1.5" />
        <path d="M120 0 C150 90 210 170 300 180 S380 300 420 360" strokeWidth="1.5" />
      </g>
      <g transform="translate(300 180)">
        <circle r="34" fill="#F0301C" opacity=".12" />
        <circle r="18" fill="#F0301C" opacity=".22" />
        <path d="M0 -26 C-11 -26 -18 -18 -18 -9 C-18 4 0 18 0 18 C0 18 18 4 18 -9 C18 -18 11 -26 0 -26 Z" fill="#F0301C" />
        <circle cy="-10" r="6" fill="#0d0d0f" />
      </g>
      <text x="300" y="232" textAnchor="middle" fill="#F5F5F7" fontFamily="JetBrains Mono, monospace" fontSize="13" letterSpacing="2">{t('contactPage.mapCaption').toUpperCase()}</text>
    </svg>
  );
}
