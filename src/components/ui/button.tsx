import Link from "next/link";
import type {
  ButtonHTMLAttributes,
  ComponentPropsWithoutRef,
  ReactNode,
} from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonBaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

type ButtonAsLink = ButtonBaseProps &
  Omit<ComponentPropsWithoutRef<typeof Link>, keyof ButtonBaseProps> & {
    href: string;
  };

type ButtonAsButton = ButtonBaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonBaseProps> & {
    href?: undefined;
  };

export type ButtonProps = ButtonAsLink | ButtonAsButton;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-spark text-white border border-spark hover:bg-deep hover:border-deep",
  secondary:
    "bg-white text-ink border border-border hover:bg-lavender hover:border-lilac/60 hover:text-deep",
  ghost:
    "bg-transparent text-ink border border-transparent hover:bg-lavender hover:text-deep",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[44px] px-4 text-sm",
  md: "min-h-[44px] px-4 text-sm",
  lg: "min-h-[44px] px-6 text-base",
};

const BASE_CLASSES =
  "inline-flex items-center justify-center gap-2 rounded-input font-medium whitespace-nowrap transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-spark focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50";

function getButtonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string
): string {
  return cn(
    BASE_CLASSES,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className
  );
}

export function Button(props: ButtonProps) {
  if (typeof props.href === "string") {
    const { variant, size, className, children, href, ...linkProps } = props;

    return (
      <Link
        href={href}
        className={getButtonClasses(variant, size, className)}
        {...linkProps}
      >
        {children}
      </Link>
    );
  }

  const {
    variant,
    size,
    className,
    children,
    type = "button",
    ...buttonProps
  } = props;

  return (
    <button
      type={type}
      className={getButtonClasses(variant, size, className)}
      {...buttonProps}
    >
      {children}
    </button>
  );
}
