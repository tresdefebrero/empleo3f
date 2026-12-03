import type { ComponentProps } from "react";
import { Paragraph } from "./Typography";
import { containers, pageWidth } from "./PageContainer.styles";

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
