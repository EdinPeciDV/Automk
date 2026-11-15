import Icon from './Icon.jsx';
import { CONFIG } from '../config.js';
import { waLink } from '../lib/whatsapp.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

/** Floating WhatsApp button, bottom-right at ≥744px (on phone it lives in the bottom nav). */
export default function FloatingWhatsApp({ raised = false }) {
  const { t } = useI18n();
  if (!CONFIG.contact.whatsapp) return null;
  return (
    <a
      href={waLink(t('wa.general'))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${t('nav.whatsappLabel')} ${t('common.newTab')}`}
      className={`fixed right-6 z-floating hidden h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-[#04130A] shadow-[0_10px_30px_rgba(0,0,0,.45)] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text focus-visible:ring-offset-2 focus-visible:ring-offset-bg tablet:flex ${raised ? 'bottom-[104px]' : 'bottom-6'}`}
    >
      <Icon name="whatsapp" size={28} />
    </a>
  );
}
