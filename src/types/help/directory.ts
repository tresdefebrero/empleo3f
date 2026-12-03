import type { helpSections } from "@/constants/help/guides";
import type { HelpGuideKind } from "@/types/help/guides";

export type HelpDirectorySection = (typeof helpSections)[number];

export type HelpDirectoryGuide = {
  kind: HelpGuideKind;
  title: string;
  action: string;
  steps: string[];
  href: string;
};

export type HelpDirectoryEntry = [string, string];

export type HelpDirectoryProps = { guides: HelpDirectoryGuide[]; questions: HelpDirectoryEntry[]; terms: HelpDirectoryEntry[] };
