import { categoryName } from "@/lib/categories";

/** Capa desenhada em CSS quando o eBook ainda não tem imagem de capa. */
export function CoverArt({ title, subtitle, color, coverUrl, category, className = "" }: {
  title: string; subtitle?: string | null; color: string; coverUrl?: string | null; category?: string; className?: string;
}) {
  if (coverUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={coverUrl} alt={`Capa do eBook ${title}`} className={`aspect-[5/7] w-full rounded-r-md rounded-l-sm object-cover ${className}`} loading="lazy" />;
  }
  return (
    <div
      role="img"
      aria-label={`Capa do eBook ${title}`}
      className={`relative aspect-[5/7] w-full overflow-hidden rounded-r-md rounded-l-sm text-center ${className}`}
      style={{ background: `linear-gradient(150deg, ${color}, color-mix(in srgb, ${color} 70%, #1E120C))` }}
    >
      <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/35 to-transparent" />
      <div className="absolute inset-[7%] flex flex-col items-center border border-ouro-300/80 px-3 py-[10%] text-ouro-300">
        <span className="text-[0.62rem] font-medium tracking-wide">ChefBook</span>
        <svg viewBox="0 0 80 70" className="mt-[12%] w-[38%]" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
          <circle cx="40" cy="48" r="18" />
          <circle cx="40" cy="48" r="12" strokeWidth="1" />
          <path d="M32 24c-4-5 4-9 0-16M40 24c-4-5 4-9 0-16M48 24c-4-5 4-9 0-16" strokeLinecap="round" />
        </svg>
        <span className="mt-auto font-display text-[clamp(1rem,2.4vw,1.45rem)] leading-tight">{title}</span>
        {subtitle && <span className="mt-2 line-clamp-2 text-[0.62rem] leading-snug text-nata/85">{subtitle}</span>}
        {category && <span className="sr-only">{categoryName(category)}</span>}
      </div>
    </div>
  );
}
