import type { ComponentProps } from "react";
import { Paragraph } from "./Typography";

const feature =
  "mx-auto w-full max-w-[45rem] py-[clamp(2rem,5vw,4rem)] text-navy";

const containers = {
  page: "",
  feature,
  message: "mx-auto max-w-lg px-4 py-10",
  featurePage: "min-h-[65vh] py-6 sm:py-10",
};
const pageWidth =
  "mx-auto w-[calc(100%-2rem)] max-w-[1200px] sm:w-[calc(100%-2.5rem)] lg:w-[calc(100%-5.25rem)]";

type ContainerElement =
  | ({ as?: "div" } & ComponentProps<"div">)
  | ({ as: "main" } & ComponentProps<"main">)
  | ({ as: "section" } & ComponentProps<"section">)
  | ({ as: "p" } & ComponentProps<"p">);

export function PageContainer({
  constrained = true,
  variant = "page",
  className = "",
  ...props
}: ContainerElement & {
  constrained?: boolean;
  variant?: keyof typeof containers;
}) {
  const classes = [
    constrained && (variant === "page" || variant === "featurePage")
      ? pageWidth
      : "",
    containers[variant],
    className,
  ]
    .filter(Boolean)
    .join(" ");
  if (props.as === "main") {
    const { as: Tag, ...attrs } = props;
    return <Tag {...attrs} className={classes} />;
  }
  if (props.as === "section") {
    const { as: Tag, ...attrs } = props;
    return <Tag {...attrs} className={classes} />;
  }
  if (props.as === "p") {
    const { as, ...attrs } = props;
    return <Paragraph {...attrs} className={classes} />;
  }
  const { as: Tag = "div", ...attrs } = props;
  return <Tag {...attrs} className={classes} />;
}
