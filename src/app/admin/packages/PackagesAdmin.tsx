"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Images, Loader2, Plus, RotateCcw } from "lucide-react";

type PackageRow = {
  id: string;
  eventSlug: string;
  name: string;
  tier: string;
  region: string;
  status: string;
  priceFrom: number | null;
  nights: number;
  itineraryDays: number;
  imagesCount: number;
  isCustom: boolean;
  hasOverride: boolean;
};

type EventRow = { slug: string; title: string; displayDate: string };

const TIERS = ["essentials", "signature", "full"];

export default function PackagesAdmin() {
  const [packages, setPackages] = useState<PackageRow[]>([]);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [writesConfigured, setWritesConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [newEvent, setNewEvent] = useState("");
  const [newTier, setNewTier] = useState("essentials");
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  const router = useRouter();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/packages");
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to load packages");
      setPackages(data.packages ?? []);
      setEvents(data.events ?? []);
      setWritesConfigured(Boolean(data.writesConfigured));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load packages");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  const grouped = useMemo(() => {
    const map = new Map<string, PackageRow[]>();
    for (const pkg of packages) {
      const list = map.get(pkg.eventSlug) ?? [];
      list.push(pkg);
      map.set(pkg.eventSlug, list);
    }
    return Array.from(map.entries());
  }, [packages]);

  const createPackage = async () => {
    if (!newEvent) {
      setError("Choose an event first.");
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventSlug: newEvent, tier: newTier, name: newName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create package");
      router.push(`/admin/packages/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create package");
    } finally {
      setCreating(false);
    }
  };

  const resetPackage = async (id: string) => {
    if (!confirm("Reset this package to its original generated content? Admin edits and photos will be removed.")) {
      return;
    }
    setActionId(id);
    try {
      const res = await fetch(`/api/admin/packages/${id}`, { method: "DELETE" });
      if (res.ok) {
        await load();
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.error ?? "Failed to reset package");
      }
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background text-text-primary p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        <div className="mb-10">
          <h1 className="text-4xl font-serif text-accent-gold-ink mb-2">Festival Packages</h1>
          <p className="text-text-secondary font-sans text-sm uppercase tracking-widest">
            Manage itineraries and photos
          </p>
        </div>

        {!writesConfigured && (
          <div className="mb-8 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
            Saving is disabled: set <span className="font-mono">GITHUB_TOKEN</span> so edits can be
            committed to the repository. Uploads are unavailable until then.
          </div>
        )}

        {error && (
          <div className="mb-8 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Create custom package */}
        <div className="mb-10 rounded-2xl border border-white/10 bg-surface/30 p-5">
          <h2 className="mb-4 font-serif text-lg text-text-primary">Create a custom package</h2>
          <div className="flex flex-col gap-3 md:flex-row md:items-end">
            <label className="flex-1 text-xs uppercase tracking-widest text-text-secondary">
              Event
              <select
                value={newEvent}
                onChange={(e) => setNewEvent(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary"
              >
                <option value="">Select an event…</option>
                {events.map((event) => (
                  <option key={event.slug} value={event.slug}>
                    {event.title} ({event.displayDate})
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs uppercase tracking-widest text-text-secondary md:w-40">
              Tier
              <select
                value={newTier}
                onChange={(e) => setNewTier(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary"
              >
                {TIERS.map((tier) => (
                  <option key={tier} value={tier}>
                    {tier}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex-1 text-xs uppercase tracking-widest text-text-secondary">
              Name (optional)
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Custom package name"
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary"
              />
            </label>
            <button
              type="button"
              onClick={createPackage}
              disabled={creating || !writesConfigured}
              className="flex items-center justify-center gap-2 rounded-full bg-accent-gold px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-black transition-all hover:bg-accent-gold/80 disabled:opacity-50"
            >
              {creating ? <Loader2 className="animate-spin" size={14} /> : <Plus size={14} />}
              Create
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-4 py-20">
            <Loader2 className="animate-spin text-accent-gold-ink" size={32} />
            <p className="italic text-text-secondary">Loading packages…</p>
          </div>
        ) : (
          <div className="space-y-10">
            {grouped.map(([eventSlug, rows]) => (
              <section key={eventSlug}>
                <h2 className="mb-3 border-b border-border pb-2 font-serif text-xl text-text-primary">
                  {events.find((e) => e.slug === eventSlug)?.title ?? eventSlug}
                </h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {rows.map((pkg) => (
                    <div
                      key={pkg.id}
                      className="flex flex-col rounded-2xl border border-white/5 bg-surface/30 p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-medium text-text-primary">{pkg.name}</h3>
                          <p className="mt-1 text-xs uppercase tracking-widest text-text-secondary">
                            {pkg.tier} · {pkg.region}
                          </p>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1">
                          {pkg.isCustom && (
                            <span className="rounded-full border border-accent-gold/30 bg-accent-gold/10 px-2 py-0.5 text-[10px] uppercase tracking-widest text-accent-gold-ink">
                              Custom
                            </span>
                          )}
                          {pkg.hasOverride && !pkg.isCustom && (
                            <span className="rounded-full border border-green-500/20 bg-green-500/10 px-2 py-0.5 text-[10px] uppercase tracking-widest text-green-400">
                              Edited
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-4 text-xs text-text-secondary">
                        <span className="inline-flex items-center gap-1">
                          <Images size={13} /> {pkg.imagesCount} photos
                        </span>
                        <span>{pkg.itineraryDays} days</span>
                        <span>{pkg.nights} nights</span>
                        <span className="capitalize">{pkg.status}</span>
                      </div>

                      <div className="mt-4 flex items-center gap-3">
                        <Link
                          href={`/admin/packages/${pkg.id}`}
                          className="inline-flex items-center gap-2 rounded-full bg-accent-gold px-4 py-2 text-xs font-bold uppercase tracking-widest text-black transition-all hover:bg-accent-gold/80"
                        >
                          Edit <ArrowRight size={13} />
                        </Link>
                        {pkg.hasOverride && (
                          <button
                            type="button"
                            onClick={() => resetPackage(pkg.id)}
                            disabled={actionId === pkg.id || !writesConfigured}
                            className="inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-4 py-2 text-xs uppercase tracking-widest text-red-400 transition-all hover:bg-red-500/20 disabled:opacity-50"
                          >
                            {actionId === pkg.id ? (
                              <Loader2 className="animate-spin" size={13} />
                            ) : (
                              <RotateCcw size={13} />
                            )}
                            Reset
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
