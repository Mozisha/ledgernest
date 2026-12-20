"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { Icon } from "./Icon";
import { buttonClass } from "./Button";
import { nav, site, whatsappLink } from "@/lib/site";
import { services } from "@/lib/services";

const ease = [0.22, 1, 0.36, 1] as const;

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock page scroll and allow Escape to close while a menu is open.
  useEffect(() => {
    if (!open && !servicesOpen) return;
    const prev = document.body.style.overflow;
    if (open) document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      setServicesOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, servicesOpen]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const solid = scrolled || open;

  const showServices = () => {
    clearTimeout(closeTimer.current);
    setServicesOpen(true);
  };
  const hideServices = () => {
    closeTimer.current = setTimeout(() => setServicesOpen(false), 120);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-700 ease-premium ${
          solid
            ? "bg-nest-950/85 shadow-[0_1px_0_color-mix(in_oklab,var(--color-accent-light)_12%,transparent)] backdrop-blur-xl"
            : "bg-gradient-to-b from-nest-950/60 to-transparent"
        }`}
      >
        <div
          className={`container-x flex items-center justify-between transition-all duration-700 ease-premium ${
            scrolled ? "h-[72px]" : "h-[92px]"
          }`}
        >
          <Logo tone="light" />

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1 rounded-full border border-ivory/10 bg-ivory/[0.04] p-1.5 backdrop-blur-md">
              {nav.map((item) => {
                const active = isActive(item.href);
                const pill = `relative flex items-center gap-1.5 rounded-full px-4 py-2 text-[0.86rem] transition-colors duration-300 ${
                  active ? "text-nest-950" : "text-ivory/75 hover:text-ivory"
                }`;
                const highlight = active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-accent-light"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                );

                if (item.href !== "/services") {
                  return (
                    <li key={item.href} className="relative isolate">
                      <Link href={item.href} aria-current={active ? "page" : undefined} className={pill}>
                        {highlight}
                        {item.label}
                      </Link>
                    </li>
                  );
                }

                return (
                  <li
                    key={item.href}
                    className="relative isolate"
                    onMouseEnter={showServices}
                    onMouseLeave={hideServices}
                    onFocus={showServices}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget)) hideServices();
                    }}
                  >
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      aria-expanded={servicesOpen}
                      aria-controls="services-menu"
                      className={pill}
                    >
                      {highlight}
                      {item.label}
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-500 ease-premium ${servicesOpen ? "rotate-180" : ""}`}
                        aria-hidden
                      />
                    </Link>
                    <AnimatePresence>
                      {servicesOpen && (
                        <motion.div
                          id="services-menu"
                          initial={{ opacity: 0, y: 10, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.98 }}
                          transition={{ duration: 0.35, ease }}
                          className="absolute top-full left-1/2 w-[620px] -translate-x-1/2 origin-top pt-4"
                        >
                          <div className="grid grid-cols-2 gap-1 rounded-3xl border border-nest-900/5 bg-ivory p-3 shadow-[0_40px_80px_-30px_rgba(11,11,12,0.55)]">
                            {services.map((s, i) => (
                              <motion.div
                                key={s.slug}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.04 * i + 0.05, duration: 0.4, ease }}
                              >
                                <Link
                                  href={`/services/${s.slug}`}
                                  onClick={() => setServicesOpen(false)}
                                  aria-current={pathname === `/services/${s.slug}` ? "page" : undefined}
                                  className="group/item flex gap-3.5 rounded-2xl p-3.5 transition-colors hover:bg-cream aria-[current=page]:bg-cream"
                                >
                                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-nest-900 text-accent-light transition-transform duration-500 ease-premium group-hover/item:-rotate-6">
                                    <Icon name={s.icon} />
                                  </span>
                                  <span>
                                    <span className="block text-[0.92rem] font-medium text-nest-900">{s.title}</span>
                                    <span className="mt-0.5 block text-[0.8rem] leading-snug text-muted">{s.short}</span>
                                  </span>
                                </Link>
                              </motion.div>
                            ))}
                            <Link
                              href="/services"
                              onClick={() => setServicesOpen(false)}
                              className="col-span-2 mt-1 flex items-center justify-between rounded-2xl bg-nest-900 px-5 py-3.5 text-[0.86rem] text-ivory transition-colors hover:bg-nest-800"
                            >
                              Compare all services
                              <ArrowRight className="h-4 w-4 text-accent-light" aria-hidden />
                            </Link>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="hidden lg:block">
            <Link href="/contact" className={buttonClass("accent", "px-6 py-3 text-[0.85rem]")}>
              Book a session
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="relative flex h-11 w-11 items-center justify-center rounded-full border border-ivory/20 text-ivory transition-colors hover:border-accent lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

      </header>

      {/* Outside the header: its backdrop blur would make it the box a fixed panel is measured against. */}
        <AnimatePresence>
          {open && (
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
              animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
              exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
              transition={{ duration: 0.55, ease }}
              className="fixed inset-0 z-[45] overflow-y-auto bg-nest-950 pt-[92px] lg:hidden"
            >
              <nav aria-label="Mobile" className="container-x flex min-h-full flex-col pt-8 pb-10">
                <ul>
                  {nav.map((item, i) => (
                    <motion.li
                      key={item.href}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.06 * i + 0.12, duration: 0.55, ease }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={isActive(item.href) ? "page" : undefined}
                        className={`flex items-baseline gap-4 border-b border-ivory/10 py-5 font-display text-[1.9rem] ${
                          isActive(item.href) ? "text-accent-light" : "text-ivory"
                        }`}
                      >
                        <span className="font-sans text-xs tracking-[0.2em] text-accent/70">0{i + 1}</span>
                        {item.label}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45, duration: 0.5 }}
                  className="mt-auto space-y-3 pt-10"
                >
                  <Link href="/contact" onClick={() => setOpen(false)} className={buttonClass("accent", "w-full")}>
                    Book a free 15-minute call
                  </Link>
                  <a
                    href={whatsappLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClass("outline-light", "w-full")}
                  >
                    WhatsApp {site.contact.whatsappDisplay}
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                </motion.div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
    </>
  );
}
