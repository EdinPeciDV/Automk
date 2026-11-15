import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { CONFIG } from '../config.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

/** JSON for a <script type="application/ld+json">, with `<` escaped. */
export function jsonLdString(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/**
 * Per-route SEO: localized title + description, canonical and Open Graph
 * (absolute URLs from CONFIG.siteUrl), optional JSON-LD.
 */
export default function Seo({ title, description, path, image, jsonLd, raw = false, type = 'website' }) {
  const { t, lang } = useI18n();
  const location = useLocation();
  const fullTitle = raw ? title : `${title}${t('meta.titleSuffix')}`;
  const url = CONFIG.siteUrl + (path ?? location.pathname);
  const img = image
    ? (/^https?:\/\//i.test(image) ? image : CONFIG.siteUrl + image)
    : CONFIG.siteUrl + CONFIG.brand.logoRound;

  return (
    <Helmet prioritizeSeoTags>
      <html lang={lang} />
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={t('meta.siteName')} />
      <meta property="og:locale" content={lang === 'en' ? 'en_US' : 'sq_AL'} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />
      <meta name="twitter:card" content="summary_large_image" />
      {jsonLd && <script type="application/ld+json">{jsonLdString(jsonLd)}</script>}
    </Helmet>
  );
}

/** schema.org AutoDealer (site-wide). Address/email only when configured. */
export function DealerJsonLd() {
  const c = CONFIG.contact;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'AutoDealer',
    name: CONFIG.brand.nameText,
    url: CONFIG.siteUrl,
    logo: CONFIG.siteUrl + CONFIG.brand.logoRound,
    image: CONFIG.siteUrl + CONFIG.brand.logoRound,
    telephone: c.phones.map(p => p.intl),
    sameAs: Object.values(CONFIG.social).filter(Boolean)
  };
  if (c.email) data.email = c.email;
  if (c.address) data.address = { '@type': 'PostalAddress', streetAddress: c.address };
  if (c.coordinates && c.coordinates.lat != null && c.coordinates.lng != null) {
    data.geo = { '@type': 'GeoCoordinates', latitude: c.coordinates.lat, longitude: c.coordinates.lng };
  }
  return (
    <Helmet>
      <script type="application/ld+json">{jsonLdString(data)}</script>
    </Helmet>
  );
}
