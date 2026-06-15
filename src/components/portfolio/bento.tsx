import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function BentoCell({
  className = "",
  children,
  delay = 0,
}: {
  className?: string;
  children: ReactNode;
  delay?: number;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: "easeOut" }}
      className={`pow-card rounded-[var(--radius)] border border-border bg-card p-5 text-card-foreground ${className}`}
    >
      {children}
    </motion.section>
  );
}

export function CellTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
      {children}
    </h2>
  );
}

export function ShimmerLine({ width = "100%" }: { width?: string }) {
  return (
    <div
      className="h-3 animate-pulse rounded bg-[var(--muted)]"
      style={{ width, animationDuration: "1.6s" }}
    />
  );
}