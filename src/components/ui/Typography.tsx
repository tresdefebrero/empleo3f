import type {
  HeadingProps,
  HeadingVariant,
  ParagraphProps,
  ParagraphVariant,
  TypographyTone,
  TypographyWeight,
} from "@/types/ui/typography";

const tones = {
  inherit: "",
  brand: "text-navy",
  ink: "text-ink",
  secondary: "text-slate-700",
  muted: "text-slate-600",
  danger: "text-red-800",
  warning: "text-amber-800",
} satisfies Record<TypographyTone, string>;

const weights = {
  inherit: "",
  light: "font-light",
  regular: "font-normal",
  medium: "font-medium",
  semibold: "font-semibold",
  bold: "font-bold",
  heavy: "font-extrabold",
} satisfies Record<TypographyWeight, string>;

const headings = {
  display: {
    classes: "text-[clamp(2.2rem,4.4vw,4.2rem)] leading-tight tracking-tight text-balance",
    weight: "semibold",
  },
  page: {
    classes: "text-[clamp(2rem,4.2vw,3.3rem)] leading-[1.1] tracking-tight text-balance",
    weight: "regular",
  },
  section: { classes: "text-3xl leading-tight tracking-tight sm:text-4xl", weight: "semibold" },
  subsection: { classes: "text-2xl leading-tight tracking-tight sm:text-3xl", weight: "semibold" },
  card: { classes: "text-xl leading-tight tracking-tight", weight: "semibold" },
  small: { classes: "text-lg leading-tight", weight: "semibold" },
  label: { classes: "text-base leading-tight", weight: "semibold" },
  eyebrow: { classes: "text-xs tracking-wide uppercase", weight: "bold" },
} satisfies Record<HeadingVariant, { classes: string; weight: TypographyWeight }>;

const paragraphs = {
  body: "",
  lead: "text-base leading-relaxed sm:text-lg",
  reading: "text-sm leading-relaxed sm:text-base",
  small: "text-sm leading-relaxed",
  caption: "text-xs leading-relaxed",
  eyebrow: "text-xs tracking-wide uppercase",
} satisfies Record<ParagraphVariant, string>;

export function Heading({
  as: Tag,
  variant = "label",
  tone = "inherit",
  weight,
  uppercase,
  className,
  ...props
}: HeadingProps) {
  const style = headings[variant];
  const classes = [
    style.classes,
    tones[tone],
    weights[weight ?? style.weight],
    uppercase && "uppercase",
    className,
  ].filter(Boolean).join(" ");
  return <Tag {...props} className={classes} />;
}

export function Paragraph({
  variant = "body",
  tone = "inherit",
  weight = "inherit",
  uppercase,
  className,
  ...props
}: ParagraphProps) {
  const classes = [
    paragraphs[variant],
    tones[tone],
    weights[weight],
    uppercase && "uppercase",
    className,
  ].filter(Boolean).join(" ");
  return <p {...props} className={classes || undefined} />;
}
