"use client";

import { useSearchParams } from "next/navigation";
import { titleFromQuery } from "@/lib/cv/cv-guidance";
import { CvGuide } from "./cv-guide";

export function CvGuideFromQuery() {
  const job = titleFromQuery(useSearchParams().get("puesto") ?? undefined);
  return <CvGuide key={job} initialJob={job} />;
}
