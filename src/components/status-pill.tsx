import type { ReactNode } from "react";

import type { StatusToken } from "@/lib/status";
import { cn } from "@/lib/utils";

const PILL: Record<StatusToken, string> = {
  ok: "bg-status-ok/15 text-status-ok",
  info: "bg-status-info/15 text-status-info",
  watch: "bg-status-watch/15 text-status-watch",
  critical: "bg-destructive/15 text-destructive",
  spilling: "bg-status-spilling/15 text-status-spilling",
};

export function StatusPill({
  token,
  children,
  className,
}: {
  token: StatusToken;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        PILL[token],
        className,
      )}
    >
      {children}
    </span>
  );
}
