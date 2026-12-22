/**
 * Feature flags.
 *
 * Plain, server-safe booleans resolved at build time. Never read a flag from
 * user input or a query parameter.
 *
 * To turn a feature on: set the matching environment variable to "true" and
 * redeploy. Unset / any other value = OFF.
 */

function envFlag(name: string): boolean {
  return process.env[name] === "true";
}

export const features = {
  /**
   * "The Social Escape" — solo & couples small-group departures around an event.
   *
   * OFF by default. When OFF:
   *   - no "The Social Escape" navigation entry is shown;
   *   - /social-escape routes return a neutral "coming soon" page with no claims;
   *   - every path chooser offers Private and Custom only.
   *
   * The Social Escape is a SEPARATE path — never a fourth package tier.
   */
  socialEscape: envFlag("NEXT_PUBLIC_FEATURE_SOCIAL_ESCAPE"),
} as const;

export type FeatureFlags = typeof features;
