import { GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ResearcherBadgeProps {
  className?: string;
}

export function ResearcherBadge({ className }: ResearcherBadgeProps) {
  return (
    <Badge variant="researcher" className={className}>
      <GraduationCap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Buildemics Researcher</span>
    </Badge>
  );
}

