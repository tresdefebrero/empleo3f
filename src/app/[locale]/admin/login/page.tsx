import { getLocale, getTranslations } from "next-intl/server";
import { Card } from "@/components/ui/Card";
import { PageContainer } from "@/components/ui/PageContainer";
import { Disclosure } from "@/components/ui/Disclosure";
import { HiddenInput } from "@/components/ui/FormLayout";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { adminLanding } from "@/lib/auth/admin-landing";

import { MunicipalLoginForm } from "./municipal-login-form";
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
  const destination = oferta && postulacion ? (
    <>
      <HiddenInput name="oferta" value={oferta} />
      <HiddenInput name="postulacion" value={postulacion} />
    </>
  ) : null;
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
            variant="section"
            weight="regular"
            id="login-title"
          >
            {t.rich("title", {
              strong: (text) => <strong>{text}</strong>,
            })}
          </Heading>
          <Paragraph variant="small" tone="secondary" className="mt-[0.55rem] mb-[1.9rem]">
            {t("intro")}
          </Paragraph>
          <MunicipalLoginForm>{destination}</MunicipalLoginForm>
          <Disclosure variant="text" summary={t("passwordAccess")} className="mt-6 border-t border-line pt-4">
            <div className="mt-4">
              <LoginForm>{destination}</LoginForm>
            </div>
          </Disclosure>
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
