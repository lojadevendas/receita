export function Logo({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const text = tone === "light" ? "text-nata" : "text-cacau";
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden>
        <path d="M6 9c5-2 10-2 14 1v24c-4-3-9-3-14-1z" fill="#E8731C" />
        <path d="M34 9c-5-2-10-2-14 1v24c4-3 9-3 14-1z" fill="#D4A24C" />
        <path d="M14 6.5c0-2.2 2.7-3.6 4.6-2.4A4 4 0 0 1 26 6.5c0 1.6-.9 2.9-2.2 3.5H16.2A3.9 3.9 0 0 1 14 6.5z" fill="#FBF5E9" stroke="#6B3E26" strokeWidth="1.2" />
      </svg>
      <span className={`font-display text-2xl leading-none ${text}`}>
        Chef<span className="text-acafrao">Book</span>
      </span>
    </span>
  );
}
