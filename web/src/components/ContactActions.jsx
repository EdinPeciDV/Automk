import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import Dialog from './Dialog.jsx';
import Icon from './Icon.jsx';
import { useToast } from './Toast.jsx';
import { CONFIG } from '../config.js';
import { telLink, waLink } from '../lib/whatsapp.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

const CallSheetContext = createContext(() => {});

/**
 * The call action sheet: Call now (tel:, either number) / WhatsApp / Copy number / Cancel.
 * A "Call" button never dials directly; it opens this sheet.
 */
export function CallSheetProvider({ children }) {
  const { t } = useI18n();
  const toast = useToast();
  const [state, setState] = useState(null);

  const open = useCallback((message = '') => setState({ message }), []);
  const close = useCallback(() => setState(null), []);

  const copy = async number => {
    const ok = await copyText(number);
    toast(ok ? t('actionSheet.copied') : t('actionSheet.copyFailed'));
    close();
  };

  const rowCls = 'flex min-h-[56px] w-full items-center gap-4 rounded-2xl px-4 text-left text-[16px] text-text transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text';

  return (
    <CallSheetContext.Provider value={open}>
      {children}
      <Dialog open={Boolean(state)} onClose={close} title={t('actionSheet.title')} variant="sheet">
        <ul className="flex flex-col gap-1">
          {CONFIG.contact.phones.map(p => (
            <li key={'call' + p.tel}>
              <a href={telLink(p.tel)} className={rowCls} onClick={close}>
                <Icon name="phone" size={22} />
                <span>{t('actionSheet.callNumber', { number: p.display })}</span>
              </a>
            </li>
          ))}
          {CONFIG.contact.whatsapp && (
            <li>
              <a href={waLink(state && state.message ? state.message : t('wa.general'))} target="_blank" rel="noopener noreferrer" className={rowCls} onClick={close}>
                <span className="text-whatsapp"><Icon name="whatsapp" size={22} /></span>
                <span>{t('actionSheet.whatsapp')}</span>
                <span className="sr-only">{t('common.newTab')}</span>
              </a>
            </li>
          )}
          {CONFIG.contact.phones.map(p => (
            <li key={'copy' + p.tel}>
              <button type="button" className={rowCls} onClick={() => copy(p.intl)}>
                <Icon name="copy" size={22} />
                <span>{t('actionSheet.copyNumber', { number: p.display })}</span>
              </button>
            </li>
          ))}
          <li className="mt-2 border-t border-border pt-2">
            <button type="button" className={`${rowCls} justify-center text-muted`} onClick={close}>
              {t('common.cancel')}
            </button>
          </li>
        </ul>
      </Dialog>
    </CallSheetContext.Provider>
  );
}

export function useCallSheet() {
  return useContext(CallSheetContext);
}

/** Social links from CONFIG; empty values are never rendered. */
export function useSocialLinks() {
  const { t } = useI18n();
  return useMemo(
    () => [
      { key: 'instagram', href: CONFIG.social.instagram, label: t('nav.instagram') },
      { key: 'facebook', href: CONFIG.social.facebook, label: t('nav.facebook') },
      { key: 'tiktok', href: CONFIG.social.tiktok, label: t('nav.tiktok') }
    ].filter(s => s.href),
    [t]
  );
}
