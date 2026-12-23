/**
 * Feature flags.
 *
 * Plain, server-safe booleans resolved at build time. Never read a flag from
 * user input or a query parameter.
 *
 * A flag is ON by default. Set the matching environment variable to exactly
 * "false" and redeploy to switch it OFF (the kill switch). Any other value —
 * including unset — leaves the feature ON, so no Vercel variable change is
 * needed for a shipped feature to go live.
 */

function envFlagDefaultOn(name: string): boolean {
  return process.env[name] !== "false";
}

export const features = {
  /**
   * "Group Travel Experience" — solo & couples small-group departures around an event.
   *
   * ON by default. Set NEXT_PUBLIC_FEATURE_SOCIAL_ESCAPE=false to switch it OFF.
   * When OFF:
   *   - no "Group Travel Experience" navigation entry is shown;
   *   - /group-travel-experience routes render a neutral notice and return noindex;
   *   - every path chooser offers Private and Custom only.
   *
   * Group Travel Experience is a SEPARATE path — never a fourth package tier.
   */
  groupTravel: envFlagDefaultOn("NEXT_PUBLIC_FEATURE_SOCIAL_ESCAPE"),
} as const;

export type FeatureFlags = typeof features;
