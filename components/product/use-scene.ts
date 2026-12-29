"use client";

import { useEffect, useRef, useState } from "react";

const VISIBLE_RATIO = 0.35;

export function useScene<T extends HTMLElement>(
  steps: number,
  interval: number,
) {
  const ref = useRef<T>(null);
  const [step, setStep] = useState<number | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer: ReturnType<typeof setInterval> | undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setStep(0);
        if (entry.intersectionRatio < VISIBLE_RATIO) return;
        observer.disconnect();
        let current = 0;
        timer = setInterval(() => {
          current += 1;
          setStep(current);
          if (current >= steps) clearInterval(timer);
        }, interval);
      },
      { threshold: [0, VISIBLE_RATIO] },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [steps, interval]);

  return {
    ref,
    animated: step !== null,
    step: step ?? steps,
    isShown: (index: number) => step === null || step > index,
  };
}
