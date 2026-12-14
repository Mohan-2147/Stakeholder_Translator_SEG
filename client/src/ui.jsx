import { useCallback, useEffect, useId as useReactId, useRef, useState } from "react";

/* Small dependency-free UI kit shared by Login and StakeholderTranslator.
   Keeps markup consistent, accessible, and responsive across the app. */

export function cn(...parts) {
  return parts.filter(Boolean).join(" ");
}

/* ---------------- Button ---------------- */

const BTN_VARIANTS = {
  primary:
    "bg-brand-400 text-ink-950 shadow-[0_1px_0_rgba(255,255,255,0.25)_inset,0_4px_14px_-4px_rgba(212,148,47,0.55)] hover:bg-brand-300 active:bg-brand-400 disabled:bg-ink-750 disabled:text-fg-3 disabled:shadow-none",
  soft: "bg-ink-800 text-fg border border-ink-600/70 hover:bg-ink-750 hover:border-ink-600 active:bg-ink-800",
  ghost:
    "bg-transparent text-fg-2 border border-ink-700 hover:text-fg hover:border-ink-600 hover:bg-ink-850",
  danger:
    "bg-transparent text-bad border border-bad/40 hover:bg-bad-soft hover:border-bad/60 active:bg-transparent",
};

const BTN_SIZES = {
  sm: "h-8 px-3 text-[12.5px] gap-1.5 rounded-lg",
  md: "h-10 px-4.5 text-[13.5px] gap-2 rounded-[10px]",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  className,
  children,
  disabled,
  type = "button",
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-150 select-none cursor-pointer",
        "disabled:cursor-not-allowed active:translate-y-px",
        BTN_VARIANTS[variant],
        BTN_SIZES[size],
        className
      )}
      {...rest}
    >
      {loading && <Spinner className="size-3.5" />}
      {children}
    </button>
  );
}

export function IconButton({ label, className, children, ...rest }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-[10px] border border-ink-700 bg-ink-850 text-fg-2",
        "transition-colors duration-150 hover:bg-ink-800 hover:text-fg cursor-pointer",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ---------------- Spinner ---------------- */

export function Spinner({ className }) {
  return (
    <svg
      className={cn("animate-spin", className)}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.22" strokeWidth="3" />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ---------------- Card ---------------- */

export function Card({ className, children, ...rest }) {
  return (
    <section
      className={cn(
        "card-sheen rounded-[var(--radius-card)] border border-ink-700/80 bg-ink-900/90",
        "p-5 shadow-[var(--shadow-card)] backdrop-blur-sm sm:p-6",
        className
      )}
      {...rest}
    >
      {children}
    </section>
  );
}

export function CardHead({ title, eyebrow, actions, className }) {
  return (
    <div
      className={cn(
        "mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3",
        className
      )}
    >
      <div className="min-w-0">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-fg-3">{title}</p>
        {eyebrow && <p className="mt-1 text-[13px] text-fg-2">{eyebrow}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ---------------- Form field ---------------- */

export function Field({ label, hint, error, htmlFor, className, children }) {
  return (
    <div className={cn("min-w-0", className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="mb-1.5 block text-xs font-semibold text-fg-2"
        >
          {label}
        </label>
      )}
      {children}
      {hint && <p className="mt-1.5 text-[11.5px] leading-relaxed text-fg-3">{hint}</p>}
      {error && <p className="mt-1.5 text-[12px] font-medium text-bad">{error}</p>}
    </div>
  );
}

export function Select({ className, children, ...rest }) {
  return (
    <div className={cn("relative", className)}>
      <select
        className="field-input appearance-none cursor-pointer pr-9"
        {...rest}
      >
        {children}
      </select>
      <svg
        className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-fg-3"
        viewBox="0 0 16 16"
        aria-hidden="true"
      >
        <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

/* ---------------- Badges & status ---------------- */

export function RagBadge({ rag, label }) {
  const styles = {
    green: "bg-good-soft text-good border-good/30",
    amber: "bg-warn-soft text-warn border-warn/30",
    red: "bg-bad-soft text-bad border-bad/30",
  };
  const dots = { green: "bg-good", amber: "bg-warn", red: "bg-bad" };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.09em]",
        styles[rag]
      )}
    >
      <span className={cn("size-1.5 rounded-full", dots[rag])} aria-hidden="true" />
      {label}
    </span>
  );
}

const STATUS_TONES = {
  good: "text-good",
  warn: "text-warn",
  bad: "text-bad",
  muted: "text-fg-3",
};

export function Status({ tone = "muted", className, children }) {
  return (
    <p className={cn("text-[12.5px] font-medium leading-relaxed", STATUS_TONES[tone], className)}>
      {children}
    </p>
  );
}

/* ---------------- Dialog ---------------- */

export function useDismiss(visible, { onClose, overlayRef }) {
  useEffect(() => {
    if (!visible) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    const onPointer = (e) => {
      if (overlayRef?.current && e.target === overlayRef.current) onClose?.();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [visible, onClose, overlayRef]);
}

/* Moves focus into the dialog and restores it when unmounted. */
export function useFocusTrap(active, containerRef) {
  useEffect(() => {
    if (!active) return;
    const node = containerRef.current;
    const previouslyFocused = document.activeElement;
    const focusables = () =>
      node
        ? [...node.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(
            (el) => !el.disabled
          )
        : [];
    const first = () => focusables()[0];
    first()?.focus();

    const onKeyDown = (e) => {
      if (e.key !== "Tab") return;
      const list = focusables();
      if (list.length === 0) return;
      const start = list[0];
      const end = list[list.length - 1];
      if (e.shiftKey && document.activeElement === start) {
        e.preventDefault();
        end.focus();
      } else if (!e.shiftKey && document.activeElement === end) {
        e.preventDefault();
        start.focus();
      }
    };
    node?.addEventListener("keydown", onKeyDown);
    return () => {
      node?.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [active, containerRef]);
}

export function Dialog({ open, onClose, labelledBy, children, widthClass = "max-w-[460px]" }) {
  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  useDismiss(open, { onClose, overlayRef });
  useFocusTrap(open, panelRef);

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink-950/70 p-4 backdrop-blur-sm animate-fade-in sm:p-6"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={cn(
          "m-auto w-full rounded-[var(--radius-card)] border border-ink-600/60 bg-ink-900 p-5 sm:p-6",
          "shadow-[var(--shadow-pop)] animate-rise",
          widthClass
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function DialogHead({ id, title, subtitle, onClose }) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4">
      <div>
        <h2 id={id} className="text-lg font-semibold tracking-tight">
          {title}
        </h2>
        {subtitle && <p className="mt-0.5 text-[12.5px] text-fg-3">{subtitle}</p>}
      </div>
      <IconButton label="Close dialog" onClick={onClose} className="-mr-1 -mt-1">
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path
            d="M1.5 1.5l11 11m0-11l-11 11"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </IconButton>
    </div>
  );
}

/* ---------------- Misc ---------------- */

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function useFieldId(prefix) {
  const id = useReactId();
  return `${prefix}-${id.replace(/:/g, "")}`;
}

export function useClipboardFeedback() {
  const [copiedKey, setCopiedKey] = useState("");
  const timer = useRef(null);
  const copy = useCallback((key, text) => {
    navigator.clipboard?.writeText(text || "");
    setCopiedKey(key);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopiedKey(""), 1500);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [copiedKey, copy];
}
