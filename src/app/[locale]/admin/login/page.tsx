import { getLocale, getTranslations } from "next-intl/server";
import { Card } from "@/components/ui/Card";
import { PageContainer } from "@/components/ui/PageContainer";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { adminLanding } from "@/lib/admin/admin-landing";

import { LoginForm } from "./login-form";
import { authenticated } from "@/lib/auth/admin-session";
import { redirect } from "@/i18n/navigation";

import { ArrowLeft } from "@/assets/icons";
export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ oferta?: string; postulacion?: string }>;
}) {
  const { oferta, postulacion } = await searchParams;
  if (await authenticated())
    return redirect({
      href: adminLanding(oferta, postulacion),
      locale: await getLocale(),
    });
  const t = await getTranslations("adminLogin");
  return (
    <PageContainer
      as="main"
      variant="centered"
      className="bg-[linear-gradient(100deg,rgba(19,39,58,0.56),rgba(20,45,54,0.29)),url('/equipo.webp')] bg-cover bg-position-[center_48%] bg-no-repeat"
    >
      <Card
        variant="floating"
        className="w-full max-w-[27.5rem] [--login-card-inset:clamp(1.5rem,5vw,3.3rem)] motion-safe:animate-portal-enter"
        aria-labelledby="login-title"
      >
        <div className="p-[var(--login-card-inset)]">
          <Heading
            as="h1"
            className="text-[clamp(1.7rem,4.5vw,2.24rem)] leading-[1.22] tracking-[-0.045em]"
            id="login-title"
          >
            {t.rich("title", {
              strong: (text) => <strong className="font-[750]">{text}</strong>,
            })}
          </Heading>
          <Paragraph className="mt-[0.55rem] mb-[1.9rem] text-[0.9rem] leading-[1.55] text-[#4c5660]">
            {t("intro")}
          </Paragraph>
          <LoginForm oferta={oferta} postulacion={postulacion} />
        </div>
        <footer className="bg-[#f0f1f2] px-[var(--login-card-inset)] py-[1.1rem] text-center">
          <Link
            variant="inline"
            className="inline-flex min-h-[34px] items-center gap-[0.4rem] text-[0.87rem] font-semibold"
            href="/"
          >
            <ArrowLeft size={16} aria-hidden /> {t("back")}
          </Link>
        </footer>
      </Card>
    </PageContainer>
  );
}
