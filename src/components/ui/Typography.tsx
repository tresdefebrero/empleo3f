import { headings, paragraphs } from "@/constants/ui/typography";

import type { ComponentProps } from "react";

type HeadingProps = ComponentProps<"h1"> & {
  as: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  variant?: keyof typeof headings;
};

export function Heading({
  as: Tag,
  variant = "inherit",
  className,
  ...props
}: HeadingProps) {
  const classes = [headings[variant], className].filter(Boolean).join(" ");
  return <Tag {...props} className={classes || undefined} />;
}

export function Paragraph({
  variant = "inherit",
  className,
  ...props
}: ComponentProps<"p"> & { variant?: keyof typeof paragraphs }) {
  const classes = [paragraphs[variant], className].filter(Boolean).join(" ");
  return <p {...props} className={classes || undefined} />;
}
