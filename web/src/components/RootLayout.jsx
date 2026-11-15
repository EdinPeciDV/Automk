import { useEffect, useRef } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import BottomNav from './BottomNav.jsx';
import FloatingWhatsApp from './FloatingWhatsApp.jsx';
import CompareTray from './CompareTray.jsx';
import Intro from './Intro.jsx';
import Gate from './Gate.jsx';
import BackgroundLayer, { BackgroundProvider } from './BackgroundLayer.jsx';
import { CallSheetProvider } from './ContactActions.jsx';
import { DealerJsonLd } from './Seo.jsx';
import { useBoot } from './BootProvider.jsx';
import { gsap, refreshScrollTriggers, useGSAP } from '../lib/gsap.js';
import { useReducedMotion } from '../lib/motion.js';
import { useCompareIds } from '../lib/collections.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

/**
 * Root layout: shared chrome (header, bottom nav, footer, floating WhatsApp,
 * compare tray), the intro and gate, and the fixed background layer.
 * While the intro or gate is visible, the site behind is inert + aria-hidden.
 */
export default function RootLayout() {
  const { t } = useI18n();
  const { phase, introMounted, entrance, locked } = useBoot();
  const location = useLocation();
  const reduced = useReducedMotion();
  const siteRef = useRef(null);
  const compareIds = useCompareIds();

  /* page entrance after the gate/intro on routes other than Home (Home runs its hero entrance) */
  useGSAP(() => {
    if (entrance < 1 || location.pathname === '/') return;
    gsap.fromTo(
      '#main',
      { opacity: 0, y: reduced ? 0 : 18 },
      { opacity: 1, y: 0, duration: reduced ? 0.4 : 0.7, ease: 'power2.out', clearProps: 'opacity,transform' }
    );
  }, { dependencies: [entrance], scope: siteRef });

  useEffect(() => {
    refreshScrollTriggers(250);
  }, [location.pathname]);

  return (
    <BackgroundProvider>
      <CallSheetProvider>
        <DealerJsonLd />
        <BackgroundLayer />
        {introMounted && <Intro />}
        {phase === 'gate' && <Gate />}
        <div
          id="site"
          ref={siteRef}
          className={locked ? 'site-locked' : 'site-open'}
          inert={locked ? '' : undefined}
          aria-hidden={locked ? 'true' : undefined}
        >
          <a href="#main" className="skip-link">{t('common.skipToContent')}</a>
          <Header />
          <main id="main" tabIndex={-1} className="relative z-content outline-none">
            <div key={location.pathname} className="page-in">
              <Outlet />
            </div>
          </main>
          <Footer />
          <CompareTray />
          <BottomNav />
          <FloatingWhatsApp raised={compareIds.length > 0} />
        </div>
        <ScrollRestoration />
      </CallSheetProvider>
    </BackgroundProvider>
  );
}
