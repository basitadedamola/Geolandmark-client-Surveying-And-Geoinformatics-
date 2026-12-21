import { clsx } from 'clsx';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 67 80" fill="none" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M53.9044 25.1241H66.2742V0H41.1494V12.3699H53.9044V25.1241Z"
        fill="#865DFF"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M24.2572 24.2575C19.3531 29.1616 19.3531 37.1127 24.2572 42.0161C29.1614 46.9203 37.1125 46.9203 42.0159 42.0161C46.92 37.1119 46.92 29.1608 42.0159 24.2575C39.5638 21.8054 36.35 20.5789 33.1362 20.5789C29.9223 20.5789 26.7085 21.8054 24.2565 24.2575H24.2572Z"
        fill="#865DFF"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.70574 9.70574C-3.23525 22.6467 -3.23525 43.6276 9.70574 56.5686L33.1372 80L56.5686 56.5686C63.0391 50.0981 66.2743 41.6172 66.2743 33.1372H53.9044C53.9044 38.6744 51.7379 43.9055 47.8221 47.8213C39.7087 55.9339 26.5656 55.9339 18.453 47.8213C10.3404 39.7087 10.3404 26.5656 18.453 18.4522C22.3688 14.5364 27.6006 12.3699 33.1379 12.3699V0C24.6571 0 16.177 3.23525 9.7065 9.70574H9.70574Z"
        fill="#009FBD"
      />
    </svg>
  );
}

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={clsx('inline-flex items-center gap-2.5', className)}>
      <LogoMark className="h-7 w-auto" />
      <span className={clsx('text-lg font-bold tracking-tight', inverted ? 'text-white' : 'text-ink')}>
        Geo<span className="text-brand-500">Landmark</span>
      </span>
    </span>
  );
}
