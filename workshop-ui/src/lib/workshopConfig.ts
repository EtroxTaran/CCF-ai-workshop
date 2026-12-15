export interface OverlayBrandingInput {
  title?: string | null;
  unitLabel?: string | null;
  accentLabel?: string | null;
}

export const NEUTRAL_BRAND = {
  organization: "virtual7",
  productTitle: "virtual7 Prompt-Werkstatt",
  shortTitle: "Prompt-Werkstatt",
  defaultUnitLabel: "virtual7",
  defaultClusterLabel: "virtual7 Praxis-Workshop",
  defaultModerationLabel: "Moderation · virtual7",
} as const;

export function getNeutralEventOverlay(overlay?: OverlayBrandingInput | null): {
  title: string;
  unitLabel: string;
  accentLabel: string;
} {
  return {
    title: overlay?.title?.trim() || NEUTRAL_BRAND.productTitle,
    unitLabel: overlay?.unitLabel?.trim() || NEUTRAL_BRAND.defaultUnitLabel,
    accentLabel: overlay?.accentLabel?.trim() || "Verlässliche KI-Systeme",
  };
}
