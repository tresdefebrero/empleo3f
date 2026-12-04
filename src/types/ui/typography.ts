import type { ComponentProps } from "react";

export type TypographyTone =
  | "inherit"
  | "brand"
  | "ink"
  | "secondary"
  | "muted"
  | "danger"
  | "warning";

export type TypographyWeight =
  | "inherit"
  | "light"
  | "regular"
  | "medium"
  | "semibold"
  | "bold"
  | "heavy";

export type HeadingVariant =
  | "display"
  | "page"
  | "section"
  | "subsection"
  | "card"
  | "small"
  | "label"
  | "eyebrow";

type TypographyOptions = {
  tone?: TypographyTone;
  weight?: TypographyWeight;
  uppercase?: boolean;
};

export type HeadingProps = ComponentProps<"h1"> & TypographyOptions & {
  as: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  variant?: HeadingVariant;
};

export type ParagraphVariant =
  | "body"
  | "lead"
  | "reading"
  | "small"
  | "caption"
  | "eyebrow";

export type ParagraphProps = ComponentProps<"p"> & TypographyOptions & {
  variant?: ParagraphVariant;
};
