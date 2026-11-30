import { HintTooltip } from "@/components/ui/hint-tooltip";
import { cn } from "@/lib/utils";

export interface M365SafeToggleProps {
  active: boolean;
  onToggle: () => void;
  testId?: string;
  className?: string;
}

const M365_SAFE_TOOLTIP =
  "Kürzt Kopierpakete automatisch auf max. 3.800 Zeichen, damit sie direkt in Microsoft 365 Copilot (4.000-Zeichen-Limit) eingefügt werden können.";

export function M365SafeToggle({
  active,
  onToggle,
  testId = "m365-compact-toggle",
  className,
}: M365SafeToggleProps) {
  return (
    <HintTooltip content={M365_SAFE_TOOLTIP}>
      <button
        type="button"
        data-testid={testId}
        aria-pressed={active}
        onClick={onToggle}
        className={cn(
          "shrink-0 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors",
          active
            ? "border-brand-lime bg-brand-lime text-brand-obsidian"
            : "bg-card text-foreground hover:bg-muted",
          className
        )}
      >
        {active ? "✓ M365-Safe (≤ 3.800 Z.)" : "M365-Safe (≤ 3.800 Z.)"}
      </button>
    </HintTooltip>
  );
}
