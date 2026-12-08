"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";

/**
 * Phone/WhatsApp field with a searchable country-code selector.
 *
 * Validates and formats with libphonenumber-js, loaded through a dynamic
 * import so it stays out of the main bundle. Emits the canonical E.164 value
 * (empty string while incomplete) plus a validity flag.
 */

type Country = { iso: string; name: string; dial: string; flag: string };

type PhoneLib = typeof import("libphonenumber-js");

let libPromise: Promise<PhoneLib> | null = null;
function loadPhoneLib(): Promise<PhoneLib> {
  if (!libPromise) libPromise = import("libphonenumber-js");
  return libPromise;
}

function flagEmoji(iso: string): string {
  if (!/^[A-Za-z]{2}$/.test(iso)) return "🌐";
  return iso
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)));
}

let displayNames: Intl.DisplayNames | null = null;
function countryName(iso: string): string {
  try {
    if (!displayNames) {
      displayNames = new Intl.DisplayNames(["en"], { type: "region" });
    }
    return displayNames.of(iso) ?? iso;
  } catch {
    return iso;
  }
}

/** Fallback ISO when we cannot detect one (asked the API, browser language). */
export function detectDefaultCountry(): string {
  if (typeof navigator !== "undefined") {
    const lang = navigator.language || (navigator.languages && navigator.languages[0]);
    const region = lang?.split("-")[1];
    if (region && /^[A-Za-z]{2}$/.test(region)) return region.toUpperCase();
  }
  return "GB";
}

type Props = {
  /** Called with the E.164 value (or "" while incomplete). */
  onValueChange: (e164: string) => void;
  /** Called with the current validity. */
  onValidityChange?: (valid: boolean) => void;
  defaultCountry?: string;
  invalid?: boolean;
  describedBy?: string;
  id?: string;
};

export default function PhoneField({
  onValueChange,
  onValidityChange,
  defaultCountry,
  invalid = false,
  describedBy,
  id = "phone",
}: Props) {
  const libRef = useRef<PhoneLib | null>(null);
  const [countries, setCountries] = useState<Country[]>([]);
  const [country, setCountry] = useState(defaultCountry || "GB");
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);

  // Load the library once (dynamic import keeps it out of the main bundle).
  useEffect(() => {
    let cancelled = false;
    loadPhoneLib()
      .then((lib) => {
        if (cancelled) return;
        libRef.current = lib;
        const list = lib
          .getCountries()
          .map((iso) => ({
            iso,
            name: countryName(iso),
            dial: `+${lib.getCountryCallingCode(iso)}`,
            flag: flagEmoji(iso),
          }))
          .sort((a, b) => a.name.localeCompare(b.name));
        setCountries(list);
      })
      .catch(() => {
        /* validation simply stays unavailable; the raw number still submits */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Adopt a late-arriving default (e.g. the geo lookup resolving).
  useEffect(() => {
    if (defaultCountry && /^[A-Za-z]{2}$/.test(defaultCountry)) {
      setCountry((current) => (value === "" ? defaultCountry.toUpperCase() : current));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultCountry]);

  // Close the dropdown on outside click.
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const emit = (raw: string, iso: string) => {
    const lib = libRef.current;
    if (!lib) {
      onValueChange("");
      onValidityChange?.(false);
      return;
    }
    const parsed = lib.parsePhoneNumberFromString(raw, iso as never);
    onValueChange(parsed?.number ?? "");
    onValidityChange?.(parsed?.isValid() ?? false);
  };

  const handleInput = (input: string) => {
    const lib = libRef.current;
    if (!lib) {
      setValue(input);
      onValueChange("");
      onValidityChange?.(false);
      return;
    }
    const formatted = new lib.AsYouType(country as never).input(input);
    setValue(formatted);
    emit(formatted, country);
  };

  const pick = (iso: string) => {
    setCountry(iso);
    setOpen(false);
    setQuery("");
    const lib = libRef.current;
    if (lib) {
      const formatted = value ? new lib.AsYouType(iso as never).input(value) : "";
      setValue(formatted);
      emit(formatted, iso);
    }
  };

  const selected = useMemo(
    () => countries.find((c) => c.iso === country),
    [countries, country]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return countries.slice(0, 60);
    return countries
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.iso.toLowerCase().includes(q) ||
          c.dial.includes(q) ||
          c.dial.replace("+", "").startsWith(q)
      )
      .slice(0, 60);
  }, [countries, query]);

  const borderClass = invalid
    ? "border-red-400"
    : "border-accent-gold/30 focus-within:border-accent-gold/60";

  return (
    <div ref={wrapRef} className="relative">
      <div
        className={`flex h-12 w-full items-stretch overflow-hidden rounded-lg border bg-black/40 ${borderClass}`}
      >
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label="Select country code"
          className="flex shrink-0 items-center gap-1 border-r border-accent-gold/20 px-3 text-sm text-white hover:bg-white/5"
        >
          <span aria-hidden>{selected?.flag ?? "🌐"}</span>
          <span className="tabular-nums">{selected?.dial ?? `+${""}`}</span>
          <ChevronDown size={14} className="text-white/60" aria-hidden />
        </button>
        <input
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={value}
          onChange={(e) => handleInput(e.target.value)}
          onFocus={() => {
            if (!libRef.current) loadPhoneLib().then((lib) => (libRef.current = lib)).catch(() => {});
          }}
          placeholder="7911 123456"
          aria-invalid={invalid}
          aria-describedby={describedBy}
          className="h-12 w-full bg-transparent px-3 text-lg text-white outline-none placeholder:text-white/40"
        />
      </div>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-full max-w-sm overflow-hidden rounded-lg border border-accent-gold/30 bg-[#0b0b0b] shadow-xl">
          <div className="flex items-center gap-2 border-b border-accent-gold/20 px-3 py-2">
            <Search size={14} className="text-white/50" aria-hidden />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country or code"
              className="h-8 w-full bg-transparent text-sm text-white outline-none placeholder:text-white/40"
            />
          </div>
          <ul role="listbox" className="max-h-60 overflow-auto py-1">
            {filtered.length === 0 && (
              <li className="px-3 py-2 text-sm text-white/50">No matches</li>
            )}
            {filtered.map((c) => (
              <li key={c.iso} role="option" aria-selected={c.iso === country}>
                <button
                  type="button"
                  onClick={() => pick(c.iso)}
                  className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-white/5 ${
                    c.iso === country ? "text-accent-gold-ink" : "text-white/90"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span aria-hidden>{c.flag}</span>
                    <span className="truncate">{c.name}</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-white/60">{c.dial}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
