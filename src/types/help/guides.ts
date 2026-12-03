import type { helpGuides } from "@/constants/help/guides";

export type HelpGuideKind = (typeof helpGuides)[number]["kind"] | "cv";
