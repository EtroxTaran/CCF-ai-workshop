import type { ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface TaskCardProps {
  eyebrow?: string;
  title: string;
  goalSummary: string;
  badgeLabel?: string;
  badgeVariant?: "default" | "lime" | "secondary" | "outline" | "success" | "warning";
  copyOrLoadSlot?: ReactNode;
  actionInstructions: ReactNode;
  successCriteria: string;
  footerSlot?: ReactNode;
  className?: string;
  testId?: string;
}

export function TaskCard({
  eyebrow,
  title,
  goalSummary,
  badgeLabel,
  badgeVariant = "secondary",
  copyOrLoadSlot,
  actionInstructions,
  successCriteria,
  footerSlot,
  className,
  testId,
}: TaskCardProps) {
  return (
    <Card
      data-testid={testId}
      className={cn("overflow-hidden border-border/80 bg-card", className)}
    >
      <CardHeader className="space-y-1.5 border-b bg-muted/20 px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            {eyebrow && (
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-ink">
                {eyebrow}
              </div>
            )}
            <CardTitle className="text-base sm:text-lg">{title}</CardTitle>
          </div>
          {badgeLabel && <Badge variant={badgeVariant}>{badgeLabel}</Badge>}
        </div>
        <CardDescription className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
          <strong className="text-foreground">Ziel:</strong> {goalSummary}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4 p-5 text-xs sm:text-sm">
        {copyOrLoadSlot && (
          <div className="space-y-2 rounded-xl border bg-background p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-brand-ink">
              1 · Kopieren oder laden
            </div>
            {copyOrLoadSlot}
          </div>
        )}

        <div className="space-y-1.5 rounded-xl border bg-background p-3.5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-brand-ink">
            {copyOrLoadSlot ? "2 · Im KI-Tool ausführen" : "1 · Was du tust"}
          </div>
          <div className="text-xs leading-relaxed text-foreground sm:text-sm">
            {actionInstructions}
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-3.5 py-2.5 text-xs">
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          <div className="leading-relaxed">
            <strong className="text-foreground">Woran du Erfolg erkennst:</strong>{" "}
            <span className="text-muted-foreground">{successCriteria}</span>
          </div>
        </div>

        {footerSlot && <div className="pt-1">{footerSlot}</div>}
      </CardContent>
    </Card>
  );
}
