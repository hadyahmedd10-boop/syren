"use client";
/* eslint-disable @next/next/no-img-element -- admin-only previews use blob/remote URLs */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  GripVertical,
  ImagePlus,
  Loader2,
  RefreshCw,
  Save,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

const ACCEPT = "image/jpeg,image/png,image/webp,image/avif";

type EditableImage = {
  id: string;
  url: string;
  path: string;
  alt?: string;
  file?: File;
  previewUrl?: string;
};

type EditableDay = {
  id: string;
  title: string;
  description: string;
  badge: "" | "Included" | "Optional";
  images: EditableImage[];
};

type PackageDetail = {
  id: string;
  eventSlug: string;
  tier: string;
  region: string;
  name: string;
  intro: string;
  status: string;
  priceFrom: number | null;
  deposit: string | null;
  nights: number;
  isCustom: boolean;
  hasOverride: boolean;
  writesConfigured: boolean;
  itinerary: {
    day: number;
    title: string;
    description: string;
    badge?: "" | "Included" | "Optional";
    images?: { url: string; path: string; alt?: string }[];
  }[];
};

const STATUSES = ["enquire", "available", "sold-out", "ended"];
const BADGES: ("" | "Included" | "Optional")[] = ["", "Included", "Optional"];

let idCounter = 0;
const nextId = () => `row-${Date.now()}-${idCounter++}`;

function imagePreview(image: EditableImage): string {
  return image.previewUrl ?? image.url;
}

export default function PackageEditor({ packageId }: { packageId: string }) {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [writesConfigured, setWritesConfigured] = useState(true);
  const [isCustom, setIsCustom] = useState(false);
  const [hasOverride, setHasOverride] = useState(false);
  const [eventSlug, setEventSlug] = useState("");
  const [tier, setTier] = useState("essentials");

  const [name, setName] = useState("");
  const [intro, setIntro] = useState("");
  const [status, setStatus] = useState("enquire");
  const [priceFrom, setPriceFrom] = useState("");
  const [deposit, setDeposit] = useState("");
  const [nights, setNights] = useState("0");
  const [days, setDays] = useState<EditableDay[]>([]);

  const [dragImage, setDragImage] = useState<{ dayId: string; index: number } | null>(null);
  const [uploadingCount, setUploadingCount] = useState(0);

  const replaceInputRef = useRef<HTMLInputElement>(null);
  const replaceTarget = useRef<{ dayId: string; index: number } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/packages/${packageId}`);
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = (await res.json()) as PackageDetail & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to load package");

      setName(data.name);
      setIntro(data.intro ?? "");
      setStatus(data.status);
      setPriceFrom(data.priceFrom === null ? "" : String(data.priceFrom));
      setDeposit(data.deposit ?? "");
      setNights(String(data.nights ?? 0));
      setEventSlug(data.eventSlug);
      setTier(data.tier);
      setIsCustom(data.isCustom);
      setHasOverride(data.hasOverride);
      setWritesConfigured(Boolean(data.writesConfigured));
      setDays(
        data.itinerary.map((day) => ({
          id: nextId(),
          title: day.title,
          description: day.description,
          badge: day.badge ?? "",
          images: (day.images ?? []).map((image) => ({
            id: nextId(),
            url: image.url,
            path: image.path,
            alt: image.alt,
          })),
        }))
      );
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load package");
    } finally {
      setLoading(false);
    }
  }, [packageId, router]);

  useEffect(() => {
    load();
  }, [load]);

  const patchDay = (dayId: string, patch: Partial<EditableDay>) => {
    setDays((prev) => prev.map((day) => (day.id === dayId ? { ...day, ...patch } : day)));
  };

  const addDay = () => {
    setDays((prev) => [
      ...prev,
      { id: nextId(), title: "", description: "", badge: "", images: [] },
    ]);
  };

  const removeDay = (dayId: string) => {
    setDays((prev) => prev.filter((day) => day.id !== dayId));
  };

  const moveDay = (index: number, direction: -1 | 1) => {
    setDays((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const addFiles = (dayId: string, files: FileList | File[]) => {
    const incoming = Array.from(files).filter((file) => file.type.startsWith("image/"));
    if (incoming.length === 0) return;
    setDays((prev) =>
      prev.map((day) =>
        day.id === dayId
          ? {
              ...day,
              images: [
                ...day.images,
                ...incoming.map((file) => ({
                  id: nextId(),
                  url: "",
                  path: "",
                  file,
                  previewUrl: URL.createObjectURL(file),
                })),
              ],
            }
          : day
      )
    );
  };

  const removeImage = (dayId: string, imageId: string) => {
    setDays((prev) =>
      prev.map((day) => {
        if (day.id !== dayId) return day;
        const target = day.images.find((image) => image.id === imageId);
        if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
        return { ...day, images: day.images.filter((image) => image.id !== imageId) };
      })
    );
  };

  const replaceImage = (dayId: string, index: number, file: File) => {
    setDays((prev) =>
      prev.map((day) => {
        if (day.id !== dayId) return day;
        const images = [...day.images];
        const previous = images[index];
        if (previous?.previewUrl) URL.revokeObjectURL(previous.previewUrl);
        images[index] = {
          id: nextId(),
          url: "",
          path: "",
          alt: previous?.alt,
          file,
          previewUrl: URL.createObjectURL(file),
        };
        return { ...day, images };
      })
    );
  };

  const reorderImage = (dayId: string, from: number, to: number) => {
    if (from === to) return;
    setDays((prev) =>
      prev.map((day) => {
        if (day.id !== dayId) return day;
        const images = [...day.images];
        const [moved] = images.splice(from, 1);
        images.splice(to, 0, moved);
        return { ...day, images };
      })
    );
  };

  const uploadPendingImages = async (): Promise<EditableDay[]> => {
    const pending = days.flatMap((day) =>
      day.images.filter((image) => image.file).map((image) => ({ dayId: day.id, image }))
    );
    if (pending.length === 0) return days;

    setUploadingCount(pending.length);
    const resolved = new Map<string, { url: string; path: string }>();
    try {
      for (const { image } of pending) {
        const form = new FormData();
        form.append("file", image.file as File);
        form.append("packageId", packageId);
        const res = await fetch("/api/admin/packages/images", { method: "POST", body: form });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Upload failed");
        resolved.set(image.id, { url: data.url, path: data.path });
      }
    } finally {
      setUploadingCount(0);
    }

    const updated = days.map((day) => ({
      ...day,
      images: day.images.map((image) => {
        const stored = resolved.get(image.id);
        if (!stored) return image;
        if (image.previewUrl) URL.revokeObjectURL(image.previewUrl);
        return { id: image.id, alt: image.alt, url: stored.url, path: stored.path };
      }),
    }));
    setDays(updated);
    return updated;
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    setStatusMessage(null);
    try {
      const withUploads = await uploadPendingImages();

      const payload = {
        eventSlug,
        tier,
        name,
        intro,
        status,
        priceFrom: priceFrom.trim() === "" ? null : Number(priceFrom),
        deposit: deposit.trim() === "" ? null : deposit,
        nights: nights.trim() === "" ? 0 : Number(nights),
        itinerary: withUploads.map((day) => ({
          title: day.title,
          description: day.description,
          badge: day.badge,
          images: day.images
            .filter((image) => image.url && image.path)
            .map((image) => ({ url: image.url, path: image.path, alt: image.alt })),
        })),
      };

      const res = await fetch(`/api/admin/packages/${packageId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save");
      setHasOverride(true);
      setStatusMessage("Saved. The live site updates after the repository change deploys.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const busy = saving || uploadingCount > 0;

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background text-text-primary">
        <Loader2 className="animate-spin text-accent-gold-ink" size={32} />
        <p className="italic text-text-secondary">Loading package…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6 text-text-primary md:p-12">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/admin/packages"
          className="mb-6 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-text-secondary transition-colors hover:text-accent-gold-ink"
        >
          <ArrowLeft size={14} /> All packages
        </Link>

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl text-accent-gold-ink">{name || packageId}</h1>
            <p className="mt-1 font-mono text-xs text-text-secondary">
              {packageId}
              {isCustom ? " · custom" : ""}
              {hasOverride && !isCustom ? " · edited" : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={save}
            disabled={busy || !writesConfigured}
            className="inline-flex items-center gap-2 rounded-full bg-accent-gold px-6 py-3 text-xs font-bold uppercase tracking-widest text-black transition-all hover:bg-accent-gold/80 disabled:opacity-50"
          >
            {busy ? <Loader2 className="animate-spin" size={15} /> : <Save size={15} />}
            {uploadingCount > 0 ? `Uploading ${uploadingCount}…` : saving ? "Saving…" : "Save changes"}
          </button>
        </div>

        {!writesConfigured && (
          <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
            Saving is disabled: set <span className="font-mono">GITHUB_TOKEN</span> to commit edits and
            uploads to the repository.
          </div>
        )}
        {error && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}
        {statusMessage && (
          <div className="mb-6 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-300">
            {statusMessage}
          </div>
        )}

        {/* Package details */}
        <section className="mb-10 rounded-2xl border border-white/10 bg-surface/30 p-6">
          <h2 className="mb-5 font-serif text-lg">Package details</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Name" full>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Status">
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
                {STATUSES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Nights">
              <input
                type="number"
                min={0}
                value={nights}
                onChange={(e) => setNights(e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Price from (USD, blank = on request)">
              <input
                type="number"
                min={0}
                value={priceFrom}
                onChange={(e) => setPriceFrom(e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Deposit">
              <input
                value={deposit}
                onChange={(e) => setDeposit(e.target.value)}
                placeholder="e.g. 20% to secure"
                className={inputClass}
              />
            </Field>
            <Field label="Intro / overview" full>
              <textarea
                value={intro}
                onChange={(e) => setIntro(e.target.value)}
                rows={4}
                className={inputClass}
              />
            </Field>
          </div>
        </section>

        {/* Itinerary */}
        <section className="mb-28">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-serif text-lg">Itinerary & photos</h2>
            <button
              type="button"
              onClick={addDay}
              className="inline-flex items-center gap-2 rounded-full border border-accent-gold/30 bg-accent-gold/10 px-4 py-2 text-xs uppercase tracking-widest text-accent-gold-ink transition-all hover:bg-accent-gold/20"
            >
              <ImagePlus size={14} /> Add day
            </button>
          </div>

          <div className="space-y-6">
            {days.map((day, dayIndex) => (
              <div key={day.id} className="rounded-2xl border border-white/10 bg-surface/30 p-5">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <span className="font-serif text-base text-accent-gold-ink">Day {dayIndex + 1}</span>
                  <div className="flex items-center gap-1.5">
                    <IconButton
                      label="Move up"
                      onClick={() => moveDay(dayIndex, -1)}
                      disabled={dayIndex === 0}
                    >
                      <ChevronUp size={15} />
                    </IconButton>
                    <IconButton
                      label="Move down"
                      onClick={() => moveDay(dayIndex, 1)}
                      disabled={dayIndex === days.length - 1}
                    >
                      <ChevronDown size={15} />
                    </IconButton>
                    <IconButton label="Remove day" onClick={() => removeDay(day.id)} danger>
                      <Trash2 size={15} />
                    </IconButton>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <Field label="Title" full>
                    <input
                      value={day.title}
                      onChange={(e) => patchDay(day.id, { title: e.target.value })}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Badge">
                    <select
                      value={day.badge}
                      onChange={(e) =>
                        patchDay(day.id, { badge: e.target.value as EditableDay["badge"] })
                      }
                      className={inputClass}
                    >
                      {BADGES.map((badge) => (
                        <option key={badge || "none"} value={badge}>
                          {badge || "None"}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Description" full>
                    <textarea
                      value={day.description}
                      onChange={(e) => patchDay(day.id, { description: e.target.value })}
                      rows={3}
                      className={inputClass}
                    />
                  </Field>
                </div>

                {/* Dropzone */}
                <DropZone
                  disabled={!writesConfigured}
                  onFiles={(files) => addFiles(day.id, files)}
                />

                {/* Image grid */}
                {day.images.length > 0 && (
                  <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {day.images.map((image, imageIndex) => (
                      <li
                        key={image.id}
                        draggable
                        onDragStart={() => setDragImage({ dayId: day.id, index: imageIndex })}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (dragImage && dragImage.dayId === day.id) {
                            reorderImage(day.id, dragImage.index, imageIndex);
                          }
                          setDragImage(null);
                        }}
                        className={`group relative overflow-hidden rounded-xl border bg-black/20 ${
                          dragImage && dragImage.dayId === day.id && dragImage.index === imageIndex
                            ? "border-accent-gold"
                            : "border-white/10"
                        }`}
                      >
                        <div className="flex items-center gap-1 px-2 py-1 text-[10px] uppercase tracking-widest text-text-secondary">
                          <GripVertical size={12} className="cursor-grab" /> {imageIndex + 1}
                        </div>
                        <div className="relative aspect-[4/3] w-full">
                          {imagePreview(image) ? (
                            <img
                              src={imagePreview(image)}
                              alt={image.alt ?? day.title ?? "Itinerary photo"}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-text-secondary">
                              <ImagePlus size={20} />
                            </div>
                          )}
                          {image.file && (
                            <span className="absolute right-1 top-1 rounded bg-amber-500/90 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-black">
                              New
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-1 p-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              replaceTarget.current = { dayId: day.id, index: imageIndex };
                              replaceInputRef.current?.click();
                            }}
                            disabled={!writesConfigured}
                            className="inline-flex items-center gap-1 rounded px-2 py-1 text-[10px] uppercase tracking-widest text-text-secondary transition-colors hover:text-accent-gold-ink disabled:opacity-50"
                          >
                            <RefreshCw size={12} /> Replace
                          </button>
                          <button
                            type="button"
                            onClick={() => removeImage(day.id, image.id)}
                            className="inline-flex items-center gap-1 rounded px-2 py-1 text-[10px] uppercase tracking-widest text-red-400 transition-colors hover:text-red-300"
                          >
                            <X size={12} /> Remove
                          </button>
                        </div>
                        <input
                          value={image.alt ?? ""}
                          onChange={(e) =>
                            setDays((prev) =>
                              prev.map((d) =>
                                d.id === day.id
                                  ? {
                                      ...d,
                                      images: d.images.map((img) =>
                                        img.id === image.id ? { ...img, alt: e.target.value } : img
                                      ),
                                    }
                                  : d
                              )
                            )
                          }
                          placeholder="Alt text"
                          className="w-full border-t border-white/10 bg-transparent px-2 py-1.5 text-[11px] text-text-primary outline-none placeholder:text-text-secondary/60"
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}

            {days.length === 0 && (
              <p className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-sm italic text-text-secondary">
                No itinerary days yet. Add the first day to get started.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Floating save bar */}
      <div className="fixed inset-x-0 bottom-0 border-t border-white/10 bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-6 py-3">
          <span className="text-xs text-text-secondary">
            {uploadingCount > 0
              ? `Uploading ${uploadingCount} photo(s)…`
              : "Photos upload when you save."}
          </span>
          <button
            type="button"
            onClick={save}
            disabled={busy || !writesConfigured}
            className="inline-flex items-center gap-2 rounded-full bg-accent-gold px-6 py-3 text-xs font-bold uppercase tracking-widest text-black transition-all hover:bg-accent-gold/80 disabled:opacity-50"
          >
            {busy ? <Loader2 className="animate-spin" size={15} /> : <Save size={15} />}
            Save changes
          </button>
        </div>
      </div>

      <input
        ref={replaceInputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file && replaceTarget.current) {
            replaceImage(replaceTarget.current.dayId, replaceTarget.current.index, file);
          }
          replaceTarget.current = null;
          e.target.value = "";
        }}
      />
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-gold/50";

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <label className={`text-xs uppercase tracking-widest text-text-secondary ${full ? "md:col-span-2" : ""}`}>
      {label}
      <div className="mt-1">{children}</div>
    </label>
  );
}

function IconButton({
  children,
  label,
  onClick,
  disabled,
  danger,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-full border p-1.5 transition-colors disabled:opacity-30 ${
        danger
          ? "border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20"
          : "border-white/10 bg-white/5 text-text-secondary hover:text-accent-gold-ink"
      }`}
    >
      {children}
    </button>
  );
}

function DropZone({ onFiles, disabled }: { onFiles: (files: FileList) => void; disabled?: boolean }) {
  const [active, setActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setActive(true);
      }}
      onDragLeave={() => setActive(false)}
      onDrop={(e) => {
        e.preventDefault();
        setActive(false);
        if (!disabled && e.dataTransfer.files.length > 0) onFiles(e.dataTransfer.files);
      }}
      onClick={() => !disabled && inputRef.current?.click()}
      className={`mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center transition-colors ${
        active ? "border-accent-gold bg-accent-gold/10" : "border-white/15 bg-black/10 hover:border-accent-gold/40"
      } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
    >
      <UploadCloud size={20} className="text-accent-gold-ink" />
      <span className="text-xs text-text-secondary">
        Drag photos here, or click to choose. Multiple files supported.
      </span>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPT}
        className="hidden"
        disabled={disabled}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) onFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
