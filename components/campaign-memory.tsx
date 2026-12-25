"use client";

import { useEffect } from "react";
import { rememberCampaignParams } from "@/lib/analytics";

export function CampaignMemory() {
  useEffect(() => {
    rememberCampaignParams();
  }, []);

  return null;
}
