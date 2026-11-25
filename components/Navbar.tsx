"use client";
import { Menu, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { Logo } from "./ui/Logo";

const LINKS = [
  { href: "/", label: "Início" },
  { href: "/ebooks", label: "eBooks" },
  { href: "/categorias", label: "Categorias" },
  { href: "/sobre", label: "Sobre Nós" },
  { href: "/contactos", label: "Contactos" },
];

export function Navbar() {
  const pathname = usePathname();
  const dark = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { items, setOpen } = useCart();

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setMenu(false), [pathname]);

  if (pathname.startsWith("/admin")) return null;

  const onDark = dark && !scrolled && !menu;
  const count = mounted ? items.length : 0;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        onDark ? "bg-transparent text-nata" : "border-b border-canela/10 bg-nata/90 text-cacau backdrop-blur-md"
      }`}
    >
      <nav className="container-cb flex h-20 items-center justify-between" aria-label="Principal">
        <Link href="/" aria-label="ChefBook, início"><Logo tone={onDark ? "light" : "dark"} /></Link>

        <ul className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <li key={l.href}>
                <Link href={l.href} aria-current={active ? "page" : undefined}
                  className={`text-[0.95rem] font-medium transition hover:text-acafrao ${active ? "text-acafrao" : ""}`}>
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setOpen(true)} className="relative rounded-full p-2.5 transition hover:bg-black/5" aria-label={`Abrir carrinho, ${count} ${count === 1 ? "item" : "itens"}`}>
            <ShoppingBag size={22} aria-hidden />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-acafrao px-1 text-xs font-bold text-white">{count}</span>
            )}
          </button>
          <button type="button" className="rounded-full p-2.5 md:hidden" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label={menu ? "Fechar menu" : "Abrir menu"}>
            {menu ? <X size={24} aria-hidden /> : <Menu size={24} aria-hidden />}
          </button>
        </div>
      </nav>

      {menu && (
        <ul className="container-cb flex flex-col gap-1 pb-6 md:hidden">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="block rounded-lg px-2 py-3 text-lg font-medium hover:bg-black/5">{l.label}</Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
