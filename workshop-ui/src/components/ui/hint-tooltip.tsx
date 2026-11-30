import * as React from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface HintTooltipProps {
  content: React.ReactNode;
  children: React.ReactElement;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  className?: string;
}

/**
 * Lightweight keyboard- & hover-accessible Radix tooltip wrapper.
 * Avoid placing native `title=""` on `children` to prevent double browser tooltips.
 */
export function HintTooltip({
  content,
  children,
  side = "top",
  align = "center",
  className,
}: HintTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent
        side={side}
        align={align}
        className={cn("max-w-xs text-xs leading-relaxed", className)}
      >
        {content}
      </TooltipContent>
    </Tooltip>
  );
}
