import type { ComponentProps } from "react";

const headings = {
  inherit: "",
  page: "my-6 text-[clamp(2rem,4.2vw,3.3rem)] leading-[1.1] font-[450] tracking-[-0.04em] text-balance",
  feature:
    "text-[clamp(2.1rem,6vw,3.5rem)] leading-[1.1] font-[450] tracking-[-0.045em]",
  section: "text-3xl font-semibold tracking-tight sm:text-4xl",
  panelSection: "text-lg font-bold tracking-tight text-navy",
  card: "text-xl font-semibold text-navy",
};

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

const paragraphs = {
  inherit: "",
  intro: "mt-[0.9rem] mb-[1.8rem] text-[1.14rem]",
  featureCopy: "mt-[0.6rem] mb-[1.1rem] leading-[1.6]",
  muted: "text-sm text-slate-600",
  detail: "text-sm text-slate-700",
  error: "text-sm text-red-800",
};

export function Paragraph({
  variant = "inherit",
  className,
  ...props
}: ComponentProps<"p"> & { variant?: keyof typeof paragraphs }) {
  const classes = [paragraphs[variant], className].filter(Boolean).join(" ");
  return <p {...props} className={classes || undefined} />;
}
