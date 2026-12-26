"use client";

import { useEffect } from "react";
import {
  CAL_LINK,
  CAL_NAMESPACE,
  prepareCal,
  setCalContext,
} from "@/lib/cal-events";
import { cn } from "@/lib/utils";

import { Button } from "./ui/button";
import { Calendar } from "lucide-react";

interface CalEmbedProps {
  label: string;
  placement?: string;
  onInteract?: () => void;
  className?: string;
}

export default function CalEmbed({
  label,
  placement = "hero",
  onInteract,
  className,
}: CalEmbedProps) {
  useEffect(() => {
    setCalContext({ placement: "hero" });
    prepareCal({ forwardQueryParams: true });
  }, []);

  const handleClick = () => {
    setCalContext({ placement });
    onInteract?.();
  };

  return (
    <Button
      onClick={handleClick}
      data-cal-namespace={CAL_NAMESPACE}
      data-cal-link={CAL_LINK}
      data-cal-config='{"layout":"month_view","useSlotsViewOnSmallScreen":"true"}'
      size="lg"
      className={cn(
        "rounded-none text-xs tracking-[0.15em] uppercase h-12 px-8",
        className,
      )}
    >
      <Calendar className="h-4 w-4 mr-2" />
      {label}
    </Button>
  );
}
