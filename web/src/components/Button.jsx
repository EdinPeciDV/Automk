import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

const BASE = 'group inline-flex min-h-tap items-center justify-center gap-2 rounded-pill px-6 text-[15px] font-medium leading-none transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-50';

export const VARIANTS = {
  primary: 'bg-text text-bg hover:bg-white',
  secondary: 'border border-border bg-surface-2 text-text hover:border-border-strong hover:bg-[#222226]',
  outline: 'border border-white/35 bg-transparent text-text hover:border-white/80',
  whatsapp: 'bg-whatsapp text-[#04130A] hover:bg-[#3ae07a]',
  ghost: 'bg-transparent text-text hover:bg-white/5'
};

function Inner({ children, arrow, icon, dot }) {
  return (
    <>
      {dot && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />}
      {icon && <Icon name={icon} size={18} />}
      <span>{children}</span>
      {arrow && (
        <span aria-hidden="true" className="transition-transform duration-300 ease-out group-hover:translate-x-1">
          <Icon name="arrowRight" size={18} />
        </span>
      )}
    </>
  );
}

/** Pill button. `to` renders a router Link, `href` an anchor, otherwise a <button>. */
const Button = forwardRef(function Button(
  { variant = 'primary', to, href, arrow, icon, dot, className = '', children, type = 'button', ...rest },
  ref
) {
  const cls = `${BASE} ${VARIANTS[variant] || VARIANTS.primary} ${className}`;
  const inner = <Inner arrow={arrow} icon={icon} dot={dot}>{children}</Inner>;
  if (to) return <Link ref={ref} to={to} className={cls} {...rest}>{inner}</Link>;
  if (href) return <a ref={ref} href={href} className={cls} {...rest}>{inner}</a>;
  return <button ref={ref} type={type} className={cls} {...rest}>{inner}</button>;
});

export default Button;

/** Round icon button (48×48 tap target). */
export const IconButton = forwardRef(function IconButton(
  { icon, label, className = '', size = 20, href, to, active, ...rest },
  ref
) {
  const cls = `inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text focus-visible:ring-offset-2 focus-visible:ring-offset-bg ${className}`;
  const content = <Icon name={icon} size={size} />;
  if (to) return <Link ref={ref} to={to} aria-label={label} className={cls} {...rest}>{content}</Link>;
  if (href) return <a ref={ref} href={href} aria-label={label} className={cls} {...rest}>{content}</a>;
  return (
    <button ref={ref} type="button" aria-label={label} aria-pressed={active} className={cls} {...rest}>
      {content}
    </button>
  );
});

export function Eyebrow({ children, className = '', dot = true, accent = false }) {
  return (
    <p className={`flex items-center gap-2 font-mono text-xs uppercase tracking-eyebrow text-muted ${className}`}>
      {dot && <span aria-hidden="true" className={accent ? 'h-1.5 w-1.5 rounded-full bg-accent' : 'h-1.5 w-1.5 rounded-full bg-text/70'} />}
      <span>{children}</span>
    </p>
  );
}
