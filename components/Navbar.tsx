"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, CalendarClock, ChevronDown, ClipboardCheck, Menu, Percent, Upload, X } from "lucide-react";
import { Logo } from "./Logo";
import { SelfAssessmentBanner } from "./SelfAssessmentBanner";
import { Icon } from "./Icon";
import { buttonClass } from "./Button";
import { explore, nav, site, whatsappLink } from "@/lib/site";
import { services } from "@/lib/services";

const ease = [0.22, 1, 0.36, 1] as const;

const exploreIcons: Record<(typeof explore)[number]["href"], typeof Upload> = {
  "/client-upload": Upload,
  "/deadline-checker": CalendarClock,
  "/vat-threshold-checker": Percent,
  "/self-assessment-checklist": ClipboardCheck,
};

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileServices, setMobileServices] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [mobileExplore, setMobileExplore] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const exploreTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock page scroll and allow Escape to close while a menu is open.
  useEffect(() => {
    if (!open && !servicesOpen && !exploreOpen) return;
    const prev = document.body.style.overflow;
    if (open) document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      setServicesOpen(false);
      setExploreOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, servicesOpen, exploreOpen]);

  const toggleMenu = () => {
    if (!open) {
      setMobileServices(pathname.startsWith("/services"));
      setMobileExplore(exploreActive);
    }
    setOpen((v) => !v);
  };

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const exploreActive = explore.some((e) => pathname.startsWith(e.href));
  const solid = scrolled || open;

  const showServices = () => {
    clearTimeout(closeTimer.current);
    setServicesOpen(true);
  };
  const hideServices = () => {
    closeTimer.current = setTimeout(() => setServicesOpen(false), 120);
  };
  const showExplore = () => {
    clearTimeout(exploreTimer.current);
    setExploreOpen(true);
  };
  const hideExplore = () => {
    exploreTimer.current = setTimeout(() => setExploreOpen(false), 120);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 print:hidden transition-all duration-700 ease-premium ${
          solid
            ? "bg-nest-950/85 shadow-[0_1px_0_color-mix(in_oklab,var(--color-accent-light)_12%,transparent)] backdrop-blur-xl"
            : "bg-gradient-to-b from-nest-950/60 to-transparent"
        }`}
      >
        <SelfAssessmentBanner collapsed={solid} />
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
                const pill = `relative flex items-center gap-1.5 rounded-full px-3 py-2 text-[0.86rem] xl:px-4 transition-colors duration-300 ${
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
              <li
                className="relative isolate"
                onMouseEnter={showExplore}
                onMouseLeave={hideExplore}
                onFocus={showExplore}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) hideExplore();
                }}
              >
                <button
                  type="button"
                  onClick={showExplore}
                  aria-expanded={exploreOpen}
                  aria-controls="explore-menu"
                  className={`relative flex items-center gap-1.5 rounded-full px-3 py-2 text-[0.86rem] transition-colors duration-300 xl:px-4 ${
                    exploreActive ? "text-nest-950" : "text-ivory/75 hover:text-ivory"
                  }`}
                >
                  {exploreActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-accent-light"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  Explore
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-500 ease-premium ${exploreOpen ? "rotate-180" : ""}`}
                    aria-hidden
                  />
                </button>
                <AnimatePresence>
                  {exploreOpen && (
                    <motion.div
                      id="explore-menu"
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.35, ease }}
                      className="absolute top-full right-0 w-[380px] origin-top-right pt-4"
                    >
                      <div className="rounded-3xl border border-nest-900/5 bg-ivory p-3 shadow-[0_40px_80px_-30px_rgba(11,11,12,0.55)]">
                        {explore.map((e, i) => {
                          const ExIcon = exploreIcons[e.href];
                          return (
                            <motion.div
                              key={e.href}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.04 * i + 0.05, duration: 0.4, ease }}
                            >
                              {i === 1 ? (
                                <p className="px-3.5 pt-3 pb-1 text-[0.7rem] font-semibold tracking-[0.2em] text-muted uppercase">
                                  Free tools
                                </p>
                              ) : null}
                              <Link
                                href={e.href}
                                onClick={() => setExploreOpen(false)}
                                aria-current={pathname.startsWith(e.href) ? "page" : undefined}
                                className="group/item flex gap-3.5 rounded-2xl p-3.5 transition-colors hover:bg-cream aria-[current=page]:bg-cream"
                              >
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-nest-900 text-accent-light transition-transform duration-500 ease-premium group-hover/item:-rotate-6">
                                  <ExIcon className="h-5 w-5" aria-hidden />
                                </span>
                                <span>
                                  <span className="block text-[0.92rem] font-medium text-nest-900">{e.label}</span>
                                  <span className="mt-0.5 block text-[0.8rem] leading-snug text-muted">{e.text}</span>
                                </span>
                              </Link>
                            </motion.div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            </ul>
          </nav>

          <div className="hidden lg:block">
            <Link href="/contact#book" className={buttonClass("accent", "px-5 py-3 text-[0.85rem] xl:px-6")}>
              Book a session
            </Link>
          </div>

          <button
            type="button"
            onClick={toggleMenu}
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
              <nav aria-label="Mobile" className="container-x flex min-h-full flex-col pt-4 pb-8">
                <ul>
                  {nav.map((item, i) => {
                    const number = <span className="font-sans text-[0.68rem] tracking-[0.2em] text-accent/70">0{i + 1}</span>;
                    const row = `flex items-baseline gap-3.5 py-3.5 font-display text-[1.3rem] ${
                      isActive(item.href) ? "text-accent-light" : "text-ivory"
                    }`;
                    return (
                      <motion.li
                        key={item.href}
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.06 * i + 0.12, duration: 0.55, ease }}
                        className="border-b border-ivory/10"
                      >
                        {item.href !== "/services" ? (
                          <Link
                            href={item.href}
                            onClick={() => setOpen(false)}
                            aria-current={isActive(item.href) ? "page" : undefined}
                            className={row}
                          >
                            {number}
                            {item.label}
                          </Link>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => setMobileServices((v) => !v)}
                              aria-expanded={mobileServices}
                              aria-controls="mobile-services"
                              className={`${row} w-full text-left`}
                            >
                              {number}
                              {item.label}
                              <ChevronDown
                                className={`ml-auto h-5 w-5 self-center text-ivory/60 transition-transform duration-500 ease-premium ${
                                  mobileServices ? "rotate-180" : ""
                                }`}
                                aria-hidden
                              />
                            </button>
                            <AnimatePresence initial={false}>
                              {mobileServices && (
                                <motion.ul
                                  id="mobile-services"
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.45, ease }}
                                  className="overflow-hidden"
                                >
                                  {services.map((sv, j) => (
                                    <motion.li
                                      key={sv.slug}
                                      initial={{ opacity: 0, x: -10 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      transition={{ delay: 0.05 * j + 0.08, duration: 0.4, ease }}
                                    >
                                      <Link
                                        href={`/services/${sv.slug}`}
                                        onClick={() => setOpen(false)}
                                        aria-current={pathname === `/services/${sv.slug}` ? "page" : undefined}
                                        className="flex items-center gap-3 rounded-xl px-1 py-2 text-ivory/85 transition-colors active:bg-ivory/5 aria-[current=page]:text-accent-light"
                                      >
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ivory/[0.07] text-accent-light">
                                          <Icon name={sv.icon} className="h-4 w-4" />
                                        </span>
                                        <span className="text-[0.92rem] leading-snug">{sv.title}</span>
                                      </Link>
                                    </motion.li>
                                  ))}
                                  <li className="pt-1 pb-3.5">
                                    <Link
                                      href="/services"
                                      onClick={() => setOpen(false)}
                                      className="flex items-center justify-between rounded-xl bg-ivory/[0.06] px-4 py-2.5 text-[0.85rem] text-ivory transition-colors active:bg-ivory/10"
                                    >
                                      Compare all services
                                      <ArrowRight className="h-4 w-4 text-accent-light" aria-hidden />
                                    </Link>
                                  </li>
                                </motion.ul>
                              )}
                            </AnimatePresence>
                          </>
                        )}
                      </motion.li>
                    );
                  })}
                  <motion.li
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 * nav.length + 0.12, duration: 0.55, ease }}
                    className="border-b border-ivory/10"
                  >
                    <button
                      type="button"
                      onClick={() => setMobileExplore((v) => !v)}
                      aria-expanded={mobileExplore}
                      aria-controls="mobile-explore"
                      className={`flex w-full items-baseline gap-3.5 py-3.5 text-left font-display text-[1.3rem] ${
                        exploreActive ? "text-accent-light" : "text-ivory"
                      }`}
                    >
                      <span className="font-sans text-[0.68rem] tracking-[0.2em] text-accent/70">0{nav.length + 1}</span>
                      Explore
                      <ChevronDown
                        className={`ml-auto h-5 w-5 self-center text-ivory/60 transition-transform duration-500 ease-premium ${
                          mobileExplore ? "rotate-180" : ""
                        }`}
                        aria-hidden
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {mobileExplore && (
                        <motion.ul
                          id="mobile-explore"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.45, ease }}
                          className="overflow-hidden pb-3"
                        >
                          {explore.map((e, j) => {
                            const ExIcon = exploreIcons[e.href];
                            return (
                              <motion.li
                                key={e.href}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.05 * j + 0.08, duration: 0.4, ease }}
                              >
                                <Link
                                  href={e.href}
                                  onClick={() => setOpen(false)}
                                  aria-current={pathname.startsWith(e.href) ? "page" : undefined}
                                  className="flex items-center gap-3 rounded-xl px-1 py-2 text-ivory/85 transition-colors active:bg-ivory/5 aria-[current=page]:text-accent-light"
                                >
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ivory/[0.07] text-accent-light">
                                    <ExIcon className="h-4 w-4" aria-hidden />
                                  </span>
                                  <span className="text-[0.92rem] leading-snug">{e.label}</span>
                                </Link>
                              </motion.li>
                            );
                          })}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </motion.li>
                </ul>
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45, duration: 0.5 }}
                  className="mt-auto space-y-2.5 pt-8"
                >
                  <Link href="/contact#book" onClick={() => setOpen(false)} className={buttonClass("accent", "w-full")}>
                    Book a session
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
