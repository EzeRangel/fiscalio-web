import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import ArtBackground from "@/public/on_the_bure_near_aylsham_norfolk_1951.16.174.jpg";

interface SceneStageProps {
  children: ReactNode;
  className?: string;
  imageClassName?: string;
}

export function SceneStage({
  children,
  className,
  imageClassName,
}: SceneStageProps) {
  return (
    <div className={cn("relative", className)}>
      <Image
        src={ArtBackground}
        fill
        sizes="(min-width: 1024px) 680px, 100vw"
        className={cn("object-cover", imageClassName)}
        alt="On the Bure, near Aylsham, Norfolk - Attributed to James Bulwer"
      />
      <div className="relative">{children}</div>
    </div>
  );
}
