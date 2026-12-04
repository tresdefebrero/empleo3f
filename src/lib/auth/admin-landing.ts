import { applicantsDialogQuery } from "@/constants/admin/applications";
import { applicationOfferPublication } from "@/services/applications/queries";

// Only authenticated callers resolve a shared application. The destination is always a local admin route.
export function adminLanding(job: unknown, application: unknown) {
  if (
    typeof job !== "string" ||
    typeof application !== "string" ||
    !job ||
    !application ||
    job.length > 200 ||
    application.length > 200
  )
    return "/admin";
  const publication = applicationOfferPublication(job, application);
  if (!publication) return "/admin";
  const base =
    publication === "archived"
      ? "/admin/ofertas/archivo"
      : "/admin/ofertas";
  return (
    base +
    "?" +
    new URLSearchParams({
      [applicantsDialogQuery.offer]: job,
      [applicantsDialogQuery.application]: application,
    })
  );
}
