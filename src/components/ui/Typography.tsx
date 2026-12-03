import type { ComponentProps } from "react";

const subsection = "text-2xl font-semibold tracking-tight";
const display = "text-3xl leading-tight tracking-tight sm:text-5xl";
const supporting = "text-sm leading-relaxed";
const reading = supporting + " text-ink sm:text-base";

const headings = {
  inherit: "",
  page: "my-6 text-[clamp(2rem,4.2vw,3.3rem)] leading-[1.1] font-[450] tracking-[-0.04em] text-balance",
  feature:
    "text-[clamp(2.1rem,6vw,3.5rem)] leading-[1.1] font-[450] tracking-[-0.045em]",
  display: display + " font-semibold",
  displayQuiet: display + " font-light",
  section: "text-3xl font-semibold tracking-tight sm:text-4xl",
  sectionStrong: "text-3xl font-bold tracking-tight text-navy sm:text-4xl",
  subsection,
  subsectionResponsive: subsection + " sm:text-3xl",
  panelSection: "text-lg font-bold tracking-tight text-navy",
  card: "text-xl font-semibold text-navy",
  cardLead:
    "max-w-[24ch] text-balance text-2xl font-bold leading-tight tracking-tight sm:text-3xl",
  dialog: "text-xl font-semibold",
  dialogResponsive: "text-xl font-semibold sm:text-2xl",
  small: "text-lg font-semibold",
  smallStrong: "text-lg font-bold",
  label: "text-base font-semibold",
  eyebrow: "text-xs font-bold tracking-wide uppercase",
};

const paragraphs = {
  inherit: "",
  intro: "mt-[0.9rem] mb-[1.8rem] text-[1.14rem]",
  featureCopy: "mt-[0.6rem] mb-[1.1rem] leading-[1.6]",
  reading,
  cardLead: "mt-3 mb-6 max-w-[50ch] " + reading,
  supporting,
  helper: "text-xs text-slate-600",
  muted: "text-sm text-slate-600",
  detail: "text-sm text-slate-700",
  detailRelaxed: supporting + " text-slate-700",
  emphasis: "font-semibold text-navy",
  error: "text-sm text-red-800",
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

export function Paragraph({
  variant = "inherit",
  className,
  ...props
}: ComponentProps<"p"> & { variant?: keyof typeof paragraphs }) {
  const classes = [paragraphs[variant], className].filter(Boolean).join(" ");
  return <p {...props} className={classes || undefined} />;
}
