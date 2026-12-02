import { cn } from "@/lib/utils";

type AvatarSize = "sm" | "md" | "lg";

export interface AvatarProps {
  name: string;
  size?: AvatarSize;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-16 w-16 text-lg",
};

const AVATAR_TINTS = [
  "bg-lavender text-deep border-lilac/45",
  "bg-chalk text-ink border-border",
  "bg-[#EEF4FA] text-[#1F4975] border-[#D3E1F0]",
  "bg-[#EEF6F2] text-[#1E563F] border-[#CFE5DA]",
  "bg-[#FBF4E9] text-[#6B4412] border-[#EEDEC5]",
  "bg-[#F8EFF6] text-[#6A2857] border-[#EAD5E6]",
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  const first = parts[0].charAt(0);
  const last = parts[parts.length - 1].charAt(0);
  return `${first}${last}`.toUpperCase();
}

function getTintIndex(name: string): number {
  const normalized = name.trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % AVATAR_TINTS.length;
}

export function Avatar({ name, size = "md", className }: AvatarProps) {
  const initials = getInitials(name);
  const tintClass = AVATAR_TINTS[getTintIndex(name)];

  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full border font-semibold tracking-tight",
        SIZE_CLASSES[size],
        tintClass,
        className
      )}
    >
      {initials}
    </span>
  );
}

