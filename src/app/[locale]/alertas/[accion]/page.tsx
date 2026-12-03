import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { mailActions } from "@/services/mail-page";

export const metadata = {
  title: "Gestionar mis alertas",
  referrer: "no-referrer" as const,
};
const messages: Record<string, string> = {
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
  searchParams: Promise<{ token?: string; estado?: string }>;
}) {
  const { accion } = await params;
  if (accion !== "baja" && accion !== "confirmar") notFound();
  const { token, estado } = await searchParams;
  const message =
    estado && Object.hasOwn(messages, estado) ? messages[estado] : undefined;
  const valid = typeof token === "string" && /^[0-9a-f]{64}$/.test(token);
  return (
    <main className="mx-auto my-12 max-w-xl border-b-4 border-aqua bg-white p-6 shadow-sm sm:p-10">
      <h1 className="mb-6 text-3xl text-navy">{mailActions[accion]}</h1>
      {message || !valid ? (
        <p role="status">{message ?? messages.invalido}</p>
      ) : (
        <form
          action={"/api/suscripciones/" + accion + "?token=" + token}
          method="post"
        >
          <button className="rounded-full bg-navy px-6 py-3 text-sm font-bold text-white">
            {mailActions[accion]}
          </button>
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
