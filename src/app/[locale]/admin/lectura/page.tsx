import { headers } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { signOut } from "@/actions/auth/session";
import { JobDirectory } from "@/components/offers/JobDirectory";
import { Button } from "@/components/ui/Controls";
import { Form } from "@/components/ui/FormLayout";
import { PageContainer } from "@/components/ui/PageContainer";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { redirect } from "@/i18n/navigation";
import { directorySearchSchema } from "@/schemas/offers/directory-search";
import { portalAccess } from "@/services/auth/admin-access";

export default async function ViewerPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const access = await portalAccess(await headers());
  if (access.status !== 200 || access.mode === "admin") {
    return redirect({
      href: access.status === 200 ? "/admin" : "/admin/login",
      locale: await getLocale(),
    });
  }
  const t = await getTranslations("viewerPanel");
  const nav = await getTranslations("adminNavigation");
  const filters = directorySearchSchema.parse(await searchParams);
  return (
    <main>
      <PageContainer className="flex flex-wrap items-center justify-between gap-4 py-8">
        <div>
          <Heading as="h1" variant="section" tone="brand">{t("title")}</Heading>
          <Paragraph variant="reading" tone="secondary" className="mt-2 break-words">
            {t("intro", { email: access.email })}
          </Paragraph>
        </div>
        <Form action={signOut}>
          <Button variant="secondary" type="submit">{nav("signOut")}</Button>
        </Form>
      </PageContainer>
      <JobDirectory filters={filters} />
    </main>
  );
}
