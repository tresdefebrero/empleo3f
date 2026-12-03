import { entrance } from "@/assets/animations/entrance";
import { navy } from "./colors";
import { guideScenes } from "./guide-scenes";
import { OfficeIllustration } from "./OfficeIllustration";

export function HelpIllustration({
  kind,
  animateIn = false,
  className = "",
}: {
  kind: "hero" | keyof typeof guideScenes;
  animateIn?: boolean;
  className?: string;
}) {
  const hero = kind === "hero";
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={hero ? "0 0 320 144" : "0 0 72 62"}
      width={hero ? 320 : 72}
      height={hero ? 144 : 62}
      color={navy}
      fill="none"
      stroke={navy}
      strokeWidth={hero ? 2 : 1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={[
        "block h-auto max-w-full shrink-0",
        animateIn && entrance,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {hero ? <OfficeIllustration /> : guideScenes[kind]}
    </svg>
  );
}
