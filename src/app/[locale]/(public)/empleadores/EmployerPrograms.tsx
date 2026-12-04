import { getTranslations } from "next-intl/server";
import { ChevronDown } from "@/assets/icons";
import { disclosureChevron } from "@/assets/animations/svg-motion";
import { Disclosure } from "@/components/ui/Disclosure";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { employerLinks } from "@/constants/navigation/employment";
import { employerProgramGroups } from "@/data/employers/programs";

export async function EmployerPrograms() {
  const t = await getTranslations("employers");
  return (
    <section id="programas" className="scroll-mt-20">
      <Heading as="h2" variant="section">{t("programTitle")}</Heading>
      <Paragraph variant="reading" tone="secondary" className="my-3">{t("programIntro")}</Paragraph>
      {employerProgramGroups.map(({ id, programs, links }) => (
        <Disclosure key={id} variant="community" summary={
          <>
            {t(`groups.${id}`)}
            <ChevronDown aria-hidden size={20} className={disclosureChevron} />
          </>
        }>
          <div className="grid gap-5 pb-5">
            {programs.map((program) => (
              <div key={program}>
                <Heading as="h3" variant="small">{t(`programs.${program}.title`)}</Heading>
                <Paragraph variant="reading" tone="secondary" className="my-1">{t(`programs.${program}.body`)}</Paragraph>
                <Link variant="inline" navigation={employerLinks[program].startsWith("/") ? undefined : "native"} href={employerLinks[program]}>{t(`programs.${program}.action`)}</Link>
              </div>
            ))}
            {links.map((link) => (
              <div key={link}>
                <Paragraph variant="reading" className="mb-1">{t(`${link}.body`)}</Paragraph>
                <Link variant="secondary" navigation="native" href={employerLinks[link]}>{t(`${link}.action`)}</Link>
              </div>
            ))}
          </div>
        </Disclosure>
      ))}
    </section>
  );
}
