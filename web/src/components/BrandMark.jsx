import { brandLogoUrl } from '../lib/carText.js';

/**
 * Monochrome brand logo rendered white via CSS mask-image + currentColor
 * (the SVG files themselves are never recoloured).
 */
export default function BrandMark({ slug, logo, className = '', label }) {
  const url = brandLogoUrl(slug, logo);
  const style = {
    WebkitMaskImage: `url("${url}")`,
    maskImage: `url("${url}")`
  };
  return (
    <span
      className={`brand-mark inline-block bg-current ${className}`}
      style={style}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : 'true'}
    />
  );
}
