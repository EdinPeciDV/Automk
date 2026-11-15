import { useId, useMemo } from 'react';
import raw from '../assets/brand/automk-logo.svg?raw';

/**
 * The AUTO MK logo, rendered inline from src/assets/brand/automk-logo.svg
 * (a trusted build-time file; the only dangerouslySetInnerHTML besides JSON-LD).
 * Every id is prefixed per instance (several logos can be on the page) and the
 * original id is kept in data-id, so the intro can target car-1…, wm-1….
 */
export default function Logo({ className = '', label = 'AUTO MK', decorative = false }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const html = useMemo(
    () =>
      raw
        .replace(/<title>[\s\S]*?<\/title>/, '')
        .replace(/\s(role|aria-label)="[^"]*"/g, '')
        .replace(/\sid="([^"]+)"/g, (_m, id) => ` id="${uid}-${id}" data-id="${id}"`)
        .replace('<svg ', '<svg aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet" '),
    [uid]
  );
  const a11y = decorative ? { 'aria-hidden': 'true' } : { role: 'img', 'aria-label': label };
  return <span className={`logo-svg ${className}`} {...a11y} dangerouslySetInnerHTML={{ __html: html }} />;
}
