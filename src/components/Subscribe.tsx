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
import { useState, type FormEvent } from "react";
import { Mail, ArrowRight } from "lucide-react";
export default function Subscribe() {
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
  return (
    <section className={featureLayout}>
      <header>
        <Mail size={30} className="mb-[0.7rem]" />
        <h1 className={featureTitle}>Alertas de empleo</h1>
        <p className={featureIntro}>
          Recibí un correo cuando se publique una nueva búsqueda en Tres de
          Febrero.
        </p>
      </header>
      <form className={featureCard} onSubmit={subscribe}>
        <label className={label}>
          Tu correo electrónico
          <input
            className={control}
            placeholder="nombre@ejemplo.com"
            type="email"
            required
            autoComplete="email"
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <p className={featureCopy}>
          Te enviaremos un enlace de confirmación. Podés cancelar las alertas
          desde cualquiera de los avisos.
        </p>
        <button className={`${primary} mt-2`} disabled={busy}>
          {busy ? "Enviando…" : "Suscribirme"}
          <ArrowRight size={17} />
        </button>
        <div className={featureStatus} role="status">
          {message}
        </div>
      </form>
    </section>
  );
}
