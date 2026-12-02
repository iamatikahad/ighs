import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

// Section heading with a small gold alpona-style ornament
export function SectionHeading({ title, subtitle, linkTo, linkLabel, align = 'left' }: {
  title: string; subtitle?: string; linkTo?: string; linkLabel?: string; align?: 'left' | 'center';
}) {
  return (
    <div className={`mb-6 ${align === 'center' ? 'text-center' : ''}`}>
      <div className={`flex items-center gap-3 ${align === 'center' ? 'justify-center' : ''}`}>
        <span className="h-px w-8 bg-brand-gold" />
        <span className="h-2 w-2 rotate-45 bg-brand-gold" />
        <h2 className="section-title !text-2xl md:!text-3xl">{title}</h2>
        <span className="h-2 w-2 rotate-45 bg-brand-gold" />
        <span className="h-px w-8 bg-brand-gold" />
      </div>
      {subtitle && <p className={`mt-2 text-sm text-gray-500 ${align === 'center' ? '' : 'max-w-2xl'}`}>{subtitle}</p>}
      {linkTo && (
        <Link to={linkTo} className="mt-1 inline-block text-sm font-medium text-brand-blue hover:underline">
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

// Scrolling notice ticker — duplicates items for seamless loop
export function NoticeTicker({ items, label }: { items: { id: any; title: string; to?: string }[]; label: string }) {
  if (!items.length) return null;
  const row = [...items, ...items];
  return (
    <div className="flex items-stretch overflow-hidden border-y border-brand-gold/40 bg-brand-gold-light/60">
      <div className="flex shrink-0 items-center bg-brand-blue px-4 py-2 text-xs font-bold uppercase tracking-wide text-white">
        {label}
      </div>
      <div className="relative flex-1 overflow-hidden py-2">
        <div className="ticker-track">
          {row.map((n, i) => (
            <span key={i} className="mx-6 inline-flex items-center gap-2 text-sm text-ink">
              <span className="h-1.5 w-1.5 rotate-45 bg-brand-gold-dark" />
              {n.to ? <a href={n.to} className="hover:text-brand-blue hover:underline">{n.title}</a> : n.title}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
