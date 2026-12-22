import { Compass, Headphones, MapPin, Sparkles } from "lucide-react";
import { SERVICE_PILLARS } from "@/config/claims";

const ICONS = [Compass, Sparkles, MapPin, Headphones] as const;

/**
 * The four always-true service pillars (local-led tours, tailored experiences,
 * private transfers, 24/7 concierge). Only claims that are always true are
 * shown — no invented ratings, counters or guarantees.
 */
export default function TrustBar({ className = "" }: { className?: string }) {
  return (
    <section className={`border-t border-border bg-surface/30 py-10 ${className}`}>
      <div className="container-x mx-auto max-w-7xl">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {SERVICE_PILLARS.map((pillar, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <div key={pillar.label} className="flex flex-col items-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-accent-gold/40 bg-accent-gold/10">
                  <Icon size={22} className="text-accent-gold-ink" aria-hidden />
                </div>
                <span className="mt-3 text-sm font-medium text-text-primary">{pillar.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
