import { getLocale, getTranslations } from "next-intl/server";
import { Card } from "@/components/ui/Card";
import { PageContainer } from "@/components/ui/PageContainer";
import { headers } from "next/headers";
import { HiddenInput } from "@/components/ui/FormLayout";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { adminLanding } from "@/lib/auth/admin-landing";

import { LoginForm } from "./login-form";
import { portalAccess } from "@/services/auth/admin-access";
import { redirect } from "@/i18n/navigation";

import { ArrowLeft } from "@/assets/icons";
export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ oferta?: string; postulacion?: string }>;
}) {
  const { oferta, postulacion } = await searchParams;
  const access = await portalAccess(await headers());
  if (access.status === 200)
    return redirect({
      href: access.mode === "admin" ? adminLanding(oferta, postulacion) : "/admin/lectura",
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
          <LoginForm>{destination}</LoginForm>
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
