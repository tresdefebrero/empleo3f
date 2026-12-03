import { Button } from "@/components/ui/Controls";
import { PublicBreadcrumbs } from "@/components/PublicBreadcrumbs";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { mailActions } from "@/services/mail-page";

export const metadata = {
  title: "Gestionar mis alertas",
  referrer: "no-referrer" as const,
};
const messages: Record<string, string> = {
  "sin-suscripcion": "Este enlace ya no corresponde a una suscripción activa.",
  invalido: "Este enlace es inválido.",
  baja: "Tu suscripción está cancelada.",
  confirmada:
    "Tus preferencias quedaron confirmadas. Vas a recibir avisos de las nuevas búsquedas que coincidan con tu selección.",
  vencido:
    "El enlace venció o ya fue utilizado. Podés volver a solicitar alertas.",
};

export default async function ManageAlert({
  params,
  searchParams,
}: {
  params: Promise<{ accion: string }>;
  searchParams: Promise<{ token?: string; estado?: string; ejemplo?: string }>;
}) {
  const { accion } = await params;
  if (accion !== "baja" && accion !== "confirmar") notFound();
  const { token, estado, ejemplo } = await searchParams;
  const preview = accion === "baja" && ejemplo === "1" && !token;
  const message =
    estado && Object.hasOwn(messages, estado) ? messages[estado] : undefined;
  const valid = typeof token === "string" && /^[0-9a-f]{64}$/.test(token);
  return (
    <main className="mx-auto my-12 max-w-xl border-b-4 border-aqua bg-white p-6 shadow-sm sm:p-10">
      <PublicBreadcrumbs
        schema={false}
        items={[
          { name: "Alertas de empleo", path: "/alertas" },
          { name: mailActions[accion], path: "/alertas/" + accion },
        ]}
      />
      <h1 className="mb-6 text-3xl text-navy">{accion === "baja" && estado === "baja" ? "Baja confirmada" : mailActions[accion]}</h1>
      {preview ? (
        <p>Esta es la vista de ejemplo. En un boletín de tu suscripción, acá podés confirmar la baja de todos tus sectores.</p>
      ) : message || !valid ? (
        <p role="status">{message ?? messages.invalido}</p>
      ) : (
        <form
          action={"/api/suscripciones/" + accion + "?token=" + token}
          method="post"
        >
          {accion === "baja" && <p className="mb-5">¿Querés dejar de recibir el boletín de empleo? Al confirmar, se cancelarán los avisos de todos los sectores que elegiste.</p>}
          <Button variant="custom" className="rounded-full bg-navy px-6 py-3 text-sm font-bold text-white">
            {accion === "baja" ? "Sí, confirmar la baja" : mailActions[accion]}
          </Button>
        </form>
      )}
      <Link
        href="/alertas"
        className="mt-6 inline-block text-sm font-semibold text-navy underline"
      >
        Volver a alertas de empleo
      </Link>
    </main>
  );
}
