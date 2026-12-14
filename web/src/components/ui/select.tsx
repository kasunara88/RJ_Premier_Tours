"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export type SelectOption = { value: string; label: string };

/**
 * Branded dropdown that replaces the browser's native <select> menu.
 * Follows the WAI-ARIA "select-only combobox" pattern: full keyboard support
 * (arrows, Home/End, Enter/Space, Esc, Tab, type-to-find) and screen readers.
 *
 * Submits like a normal form field through a hidden input, and fires a
 * bubbling native "change" event on it, so forms that listen for "change"
 * (auto-search) keep working.
 */
export function Select({
  name,
  label,
  options,
  defaultValue = "",
  hideLabel = false,
  align = "left",
  className = "",
  buttonClassName = "",
  onValueChange,
}: {
  name: string;
  label: string;
  options: SelectOption[];
  defaultValue?: string;
  hideLabel?: boolean;
  align?: "left" | "right";
  className?: string;
  buttonClassName?: string;
  onValueChange?: (value: string) => void;
}) {
  const id = useId();
  const labelId = `${id}-label`;
  const listId = `${id}-list`;
  const optionId = (i: number) => `${id}-opt-${i}`;

  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typeahead = useRef({ text: "", at: 0 });
  const userPicked = useRef(false);

  // When the page hands us a new value (e.g. after "Clear"), show it.
  const [prevDefault, setPrevDefault] = useState(defaultValue);
  if (defaultValue !== prevDefault) {
    setPrevDefault(defaultValue);
    setValue(defaultValue);
  }

  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value));
  const selected = options[selectedIndex];

  // After the user's pick is rendered into the hidden input, tell the form.
  useEffect(() => {
    if (!userPicked.current) return;
    userPicked.current = false;
    inputRef.current?.dispatchEvent(new Event("change", { bubbles: true }));
    onValueChange?.(value);
  }, [value, onValueChange]);

  // Close when clicking or tapping anywhere else.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Keep the highlighted option scrolled into view.
  useEffect(() => {
    if (open) listRef.current?.querySelector<HTMLElement>(`#${CSS.escape(optionId(active))}`)?.scrollIntoView({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, active]);

  function openList(index = selectedIndex) {
    setActive(index);
    setOpen(true);
  }

  function choose(index: number) {
    const opt = options[index];
    if (opt && opt.value !== value) {
      userPicked.current = true;
      setValue(opt.value);
    }
    setOpen(false);
    buttonRef.current?.focus();
  }

  function findByText(key: string) {
    const t = typeahead.current;
    const now = Date.now();
    t.text = now - t.at > 600 ? key : t.text + key;
    t.at = now;
    const start = open ? active : selectedIndex;
    const ordered = [...options.slice(start + 1), ...options.slice(0, start + 1)];
    const hit = ordered.find((o) => o.label.toLowerCase().startsWith(t.text.toLowerCase()));
    return hit ? options.indexOf(hit) : -1;
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const last = options.length - 1;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openList(e.key === "ArrowUp" ? Math.max(0, selectedIndex - 1) : selectedIndex);
      } else if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        openList(e.key === "Home" ? 0 : last);
      } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const i = findByText(e.key);
        if (i >= 0 && options[i].value !== value) {
          userPicked.current = true;
          setValue(options[i].value);
        }
      }
      return;
    }
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => Math.min(last, a + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((a) => Math.max(0, a - 1));
        break;
      case "Home":
      case "PageUp":
        e.preventDefault();
        setActive(0);
        break;
      case "End":
      case "PageDown":
        e.preventDefault();
        setActive(last);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(active);
        break;
      case "Escape":
        e.preventDefault();
        setOpen(false);
        break;
      case "Tab":
        choose(active);
        break;
      default:
        if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
          const i = findByText(e.key);
          if (i >= 0) setActive(i);
        }
    }
  }

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <span id={labelId} className={hideLabel ? "sr-only" : "mb-2 block text-sm font-semibold"}>
        {label}
      </span>
      <input ref={inputRef} type="hidden" name={name} value={value} />

      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? optionId(active) : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={`flex w-full items-center justify-between gap-3 rounded-xl bg-white px-3.5 py-2.5 text-left ring-1 transition outline-none hover:ring-brand-500/50 focus-visible:ring-2 focus-visible:ring-brand-500 ${
          open ? "ring-2 ring-brand-500" : "ring-brand-100"
        } ${buttonClassName}`}
      >
        <span className={`truncate ${selected?.value === "" ? "text-ink/60" : "text-ink"}`}>{selected?.label}</span>
        <ChevronDown className={`size-4 shrink-0 text-ink/50 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        aria-labelledby={labelId}
        tabIndex={-1}
        hidden={!open}
        className={`absolute z-50 mt-2 max-h-72 min-w-full overflow-auto rounded-2xl bg-white p-1.5 shadow-xl shadow-brand-900/10 ring-1 ring-ink/5 ${
          align === "right" ? "right-0" : "left-0"
        } ${open ? "animate-[select-in_140ms_ease-out]" : ""}`}
      >
        {options.map((o, i) => {
          const isSelected = o.value === value;
          return (
            <li
              key={o.value}
              id={optionId(i)}
              role="option"
              aria-selected={isSelected}
              onPointerMove={() => setActive(i)}
              onPointerDown={(e) => e.preventDefault()} /* keep focus on the button */
              onClick={() => choose(i)}
              className={`flex cursor-pointer items-center justify-between gap-6 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm ${
                i === active ? "bg-brand-50 text-brand-900" : "text-ink/80"
              } ${isSelected ? "font-semibold text-brand-700" : ""}`}
            >
              {o.label}
              <Check className={`size-4 text-brand-700 ${isSelected ? "" : "invisible"}`} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
