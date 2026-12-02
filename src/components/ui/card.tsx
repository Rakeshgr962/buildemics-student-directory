import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type CardVariant = "white" | "lavender";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  white: "bg-white border border-border",
  lavender: "bg-lavender border border-lilac/40",
};

export function Card({
  variant = "white",
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn("rounded-card", VARIANT_CLASSES[variant], className)}
      {...props}
    >
      {children}
    </div>
  );
}

