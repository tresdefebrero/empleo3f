import type { CvFieldHintVariant } from "@/types/cv/field-hint";
import { HelpIllustration } from "@/assets/illustrations/HelpIllustration";
import { Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";

const tones = {
  cv: "border-teal-600 bg-mint",
  search: "border-blue bg-[#e9f3fa]",
  offer: "border-[#bc821e] bg-[#fff5d9]",
  apply: "border-[#806da7] bg-[#f1edf8]",
  skill: "border-[#ba725c] bg-[#fbede8]",
} satisfies Record<CvFieldHintVariant, string>;

export function CvFieldHint({
  id,
  hidden,
  variant,
  hint,
  example,
}: {
  id: string;
  hidden: boolean;
  variant: CvFieldHintVariant;
  hint: string;
  example: string;
}) {
  const t = useTranslations("cvGuide");
  return (
    <aside
      id={id}
      hidden={hidden}
      className={
        "mt-2 self-start rounded-lg border-l-4 px-4 py-3 text-sm leading-relaxed text-navy motion-safe:animate-portal-enter md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0 md:p-5 " +
        tones[variant]
      }
    >
      <HelpIllustration
        kind={variant}
        className="float-right mb-1 ml-3 !w-12 md:float-none md:mb-3 md:ml-0 md:!w-20"
      />
      <Paragraph>{hint}</Paragraph>
      <Paragraph className="mt-2">
        <strong>{t("example")}</strong> {example}
      </Paragraph>
    </aside>
  );
}
