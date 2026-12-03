import type { ComponentProps } from "react";

export type HeadingVariant =
  | "inherit"
  | "page"
  | "feature"
  | "display"
  | "displayQuiet"
  | "section"
  | "sectionStrong"
  | "subsection"
  | "subsectionResponsive"
  | "panelSection"
  | "card"
  | "cardLead"
  | "dialog"
  | "dialogResponsive"
  | "small"
  | "smallStrong"
  | "label"
  | "eyebrow";

export type HeadingProps = ComponentProps<"h1"> & {
  as: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  variant?: HeadingVariant;
};

export type ParagraphVariant = 
  | "inherit"
  | "intro"
  | "featureCopy"
  | "reading"
  | "cardLead"
  | "supporting"
  | "helper"
  | "muted"
  | "detail"
  | "detailRelaxed"
  | "emphasis"
  | "error";

export type ParagraphProps = ComponentProps<"p"> & { variant?: ParagraphVariant };
