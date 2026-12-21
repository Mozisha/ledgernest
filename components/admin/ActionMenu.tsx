"use client";

import { MoreVertical } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

const MENU_W = 220;

/** Class for one row of the menu (link or button). */
export const menuItem =
  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-cream hover:no-underline focus:bg-cream focus:outline-none disabled:opacity-40";

export type MenuApi = {
  /** Close the menu (optionally returning focus to the ⋮ button). */
  close: (focusButton?: boolean) => void;
  /** Swap the menu's contents for a confirm step, e.g. before deleting. */
  confirming: boolean;
  setConfirming: (v: boolean) => void;
};

const MenuContext = createContext<MenuApi | null>(null);

/** Inside an ActionMenu: close the menu or switch to its confirm step. */
export function useMenu(): MenuApi {
  const api = useContext(MenuContext);
  if (!api) throw new Error("useMenu must be used inside <ActionMenu>");
  return api;
}

/**
 * A "⋮" button that opens a small actions menu. The menu is fixed-positioned so
 * a table's sideways scroll area can't cut it off; it flips upwards near the
 * bottom of the screen. Arrow keys, Home/End and Esc work as in a native menu.
 */
export function ActionMenu({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const close = useCallback((focusButton = false) => {
    setOpen(false);
    setConfirming(false);
    if (focusButton) btnRef.current?.focus();
  }, []);

  const api = useMemo<MenuApi>(
    () => ({ close, confirming, setConfirming }),
    [close, confirming],
  );

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const b = btnRef.current?.getBoundingClientRect();
      const h = menuRef.current?.offsetHeight ?? 0;
      if (!b) return;
      const below = b.bottom + 6;
      const top =
        below + h > window.innerHeight - 8 ? Math.max(8, b.top - h - 6) : below;
      const left = Math.min(
        Math.max(8, b.right - MENU_W),
        window.innerWidth - MENU_W - 8,
      );
      setPos({ top, left });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, confirming]);

  useEffect(() => {
    if (!open) return;
    menuRef.current
      ?.querySelector<HTMLElement>("[role=menuitem]:not(:disabled)")
      ?.focus();
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!menuRef.current?.contains(t) && !btnRef.current?.contains(t))
        close();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, confirming, close]);

  function onMenuKey(e: React.KeyboardEvent) {
    const items = [
      ...(menuRef.current?.querySelectorAll<HTMLElement>(
        "[role=menuitem]:not(:disabled)",
      ) ?? []),
    ];
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "Tab") {
      close();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = items.length;
      items[(i + (e.key === "ArrowDown" ? 1 : -1) + n) % n]?.focus();
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      items[e.key === "Home" ? 0 : items.length - 1]?.focus();
    }
  }

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => (open ? close() : setOpen(true))}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border text-muted hover:text-ink ${
          open
            ? "border-ink bg-cream text-ink"
            : "border-transparent hover:border-line hover:bg-white"
        }`}
      >
        <MoreVertical size={18} aria-hidden="true" />
      </button>

      {open ? (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={label}
          onKeyDown={onMenuKey}
          style={{
            top: pos?.top ?? -9999,
            left: pos?.left ?? -9999,
            width: MENU_W,
          }}
          className="select-pop fixed z-50 rounded-xl border border-line bg-white p-1.5 font-sans shadow-[0_12px_32px_-12px_rgba(27,23,19,.35)]"
        >
          <MenuContext.Provider value={api}>{children}</MenuContext.Provider>
        </div>
      ) : null}
    </>
  );
}

/** The standard "Delete … for good?" confirm step shown inside a menu. */
export function ConfirmDelete({
  title,
  note = "This can’t be undone.",
  onCancel,
  children,
}: {
  title: string;
  note?: string;
  onCancel: () => void;
  /** The "Yes, delete" button (or a form around it). */
  children: ReactNode;
}) {
  return (
    <div className="p-2">
      <p className="mb-2 mt-0 text-sm font-semibold text-red-800">{title}</p>
      <p className="mb-3 mt-0 text-xs text-muted">{note}</p>
      <div className="flex gap-1.5">
        {children}
        <button
          type="button"
          role="menuitem"
          onClick={onCancel}
          className="min-h-9 flex-1 rounded-lg border border-line bg-white px-2.5 text-sm"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

export const confirmDeleteBtn =
  "min-h-9 flex-1 whitespace-nowrap rounded-lg bg-red-800 px-2.5 text-sm font-semibold text-white disabled:opacity-60";
