"use client";
import {
  control,
  featureCard,
  featureCopy,
  featureIntro,
  featureLayout,
  featureStatus,
  featureTitle,
  label,
  primary,
} from "@/components/municipal-styles";
import { useId, useState, type FormEvent } from "react";
import { pageWidth } from "@/components/ui/layout";
import { Mail, ArrowRight } from "lucide-react";
export default function Subscribe({ inline = false }: { inline?: boolean }) {
  const emailId = useId();
  const [email, setEmail] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  async function subscribe(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/suscripciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      setMessage(data.message || data.error || "Volvé a intentarlo.");
      if (response.ok) setEmail("");
    } catch {
      setMessage("No pudimos conectar con el portal. Probá de nuevo.");
    } finally {
      setBusy(false);
    }
  }
  const Title = inline ? "h2" : "h1";
  return (
    <section
      id={inline ? "suscripcion" : undefined}
      className={inline ? "bg-aqua py-7 text-navy sm:py-10" : featureLayout}
    >
      <div
        className={
          inline
            ? pageWidth + " grid items-start gap-5 lg:grid-cols-2 lg:gap-12"
            : undefined
        }
      >
        <header>
          {!inline && <Mail size={30} className="mb-[0.7rem]" aria-hidden />}
          <Title
            className={
              inline
                ? "text-2xl font-bold tracking-tight sm:text-3xl"
                : featureTitle
            }
          >
            {inline ? "Recibí alertas de empleo" : "Alertas de empleo"}
          </Title>
          <p className={inline ? "mt-2 max-w-[44ch] text-sm" : featureIntro}>
            Recibí un correo cuando se publique una nueva búsqueda en Tres de
            Febrero.
          </p>
        </header>
        <form className={inline ? "min-w-0" : featureCard} onSubmit={subscribe}>
          <label
            htmlFor={emailId}
            className={inline ? "mb-2 block text-sm font-semibold" : label}
          >
            Tu correo electrónico
          </label>
          <div
            className={
              inline ? "flex flex-col gap-2 sm:flex-row sm:gap-0" : undefined
            }
          >
            <input
              id={emailId}
              className={
                inline
                  ? "min-h-11 min-w-0 flex-1 rounded-sm border border-[#889da8] bg-white px-3 text-base text-ink sm:rounded-r-none"
                  : control + " mt-2"
              }
              placeholder="nombre@ejemplo.com"
              type="email"
              required
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {inline && (
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-navy px-5 py-2 text-sm font-bold text-white hover:bg-blue disabled:opacity-65 sm:rounded-l-none"
                disabled={busy}
              >
                {busy ? "Enviando…" : "Suscribirme"}{" "}
                <ArrowRight size={17} aria-hidden />
              </button>
            )}
          </div>
          <p className={inline ? "mt-2 text-xs leading-normal" : featureCopy}>
            Te enviaremos un enlace de confirmación. Podés cancelar las alertas
            desde cualquiera de los avisos.
          </p>
          {!inline && (
            <button className={`${primary} mt-2`} disabled={busy}>
              {busy ? "Enviando…" : "Suscribirme"}{" "}
              <ArrowRight size={17} aria-hidden />
            </button>
          )}
          <div className={featureStatus} role="status">
            {message}
          </div>
        </form>
      </div>
    </section>
  );
}
