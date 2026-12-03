import type { ComponentProps } from "react";
import { Paragraph } from "./Typography";
import { pageWidth } from "@/constants/ui/layout";

type ContainerElement =
  | ({ as?: "div" } & ComponentProps<"div">)
  | ({ as: "main" } & ComponentProps<"main">)
  | ({ as: "p" } & ComponentProps<"p">);

export function PageContainer({
  constrained = true,
  className = "",
  ...props
}: ContainerElement & { constrained?: boolean }) {
  const classes = (constrained ? pageWidth + " " : "") + className;
  if (props.as === "main") {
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
