import type { ReactNode, Ref } from "react";
import { cn } from "@/lib/utils";

interface SceneFrameProps {
  summary: string;
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLElement>;
}

export function SceneFrame({
  summary,
  children,
  className,
  ref,
}: SceneFrameProps) {
  return (
    <figure
      ref={ref}
      className={cn("border border-border bg-background text-left", className)}
    >
      <div aria-hidden="true">{children}</div>
      <figcaption className="sr-only">{summary}</figcaption>
    </figure>
  );
}
