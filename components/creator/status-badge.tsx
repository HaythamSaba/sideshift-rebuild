import { Badge } from "@/components/ui/badge";
import {
  APPLICATION_STATUS_LABELS,
  type ApplicationStatus,
} from "@/lib/types";

const tone: Record<ApplicationStatus, "neutral" | "green" | "zinc"> = {
  pending: "neutral",
  approved: "green",
  rejected: "zinc",
  withdrawn: "zinc",
};

export function ApplicationStatusBadge({
  status,
}: {
  status: ApplicationStatus;
}) {
  return (
    <Badge tone={tone[status]}>{APPLICATION_STATUS_LABELS[status]}</Badge>
  );
}
