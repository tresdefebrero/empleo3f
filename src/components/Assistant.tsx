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
  featureSubtitle,
  focus,
  link,
} from "@/components/municipal-styles";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, MessageCircle, Mail } from "lucide-react";
import { suggestions, whatsapp, type Answer } from "@/services/questions";

export default function Assistant({ compact = false }: { compact?: boolean }) {
  const card = compact
    ? "border-b border-line bg-white px-4 py-4"
    : featureCard;
  const subtitle = compact ? "mb-3 text-base font-bold" : featureSubtitle;
  const [question, setQuestion] = useState(""),
    [answer, setAnswer] = useState<Answer | null>(null),
    [asked, setAsked] = useState("");
  const [email, setEmail] = useState(""),
    [challenge, setChallenge] = useState(""),
    [code, setCode] = useState("");
  const [verified, setVerified] = useState(false),
    [remaining, setRemaining] = useState(3),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/asistente", { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => {
        setVerified(data.verified);
        setRemaining(data.remaining);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  async function ask(q: string) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/asistente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = await response.json();
      if (response.status === 429) {
        setRemaining(0);
        window.location.assign(whatsapp);
        return;
      }
      if (response.status === 401) setVerified(false);
      if (!response.ok)
        throw Error(data.error || "No pudimos completar la consulta.");
      setAnswer(data.answer);
      setRemaining(data.remaining);
      setAsked(q);
      setQuestion("");
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : "No se pudo conectar. Probá de nuevo.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function identify(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/asistente/identidad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(challenge ? { challenge, code } : { email }),
      });
      const data = await response.json();
      if (!response.ok)
        throw Error(data.error || "No pudimos verificar tu correo.");
      if (data.challenge) {
        setChallenge(data.challenge);
        setMessage("Revisá tu correo e ingresá el código de seis dígitos.");
      } else {
        setVerified(true);
        setRemaining(data.remaining);
        setMessage("Correo verificado.");
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Volvé a intentarlo.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={compact ? "text-sm text-navy" : featureLayout}>
      {!compact && (
        <header>
          <MessageCircle size={30} className="mb-[0.7rem]" />
          <h1 className={featureTitle}>Asistente de empleo</h1>
          <p className={featureIntro}>
            Consultá las búsquedas de Tres de Febrero y encontrá la ficha que
            necesitás.
          </p>
        </header>
      )}
      <section className={card}>
        <h2 className={subtitle}>Preguntas frecuentes</h2>
        <div className="grid gap-2">
          {suggestions.map((q) => (
            <button
              className={`flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-2.5 border-b border-[#c6cdcf] bg-[#f2f3f4] px-[0.9rem] py-[0.7rem] text-left hover:bg-[#e5ede9] disabled:cursor-wait disabled:opacity-65 ${focus}`}
              type="button"
              key={q}
              disabled={busy}
              onClick={() => ask(q)}
            >
              {q}
              <ArrowRight size={17} />
            </button>
          ))}
        </div>
      </section>
      <div aria-live="polite">
        {answer && (
          <section className={card}>
            <h2 className={subtitle}>{asked}</h2>
            <p className={`${featureCopy} whitespace-pre-line`}>
              {answer.text}
            </p>
            <ul className="list-disc space-y-[0.4rem] pl-[1.3rem]">
              {answer.links.map((link, i) => (
                <li key={link.href + i}>
                  <a
                    className="underline underline-offset-[3px] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#26829c]"
                    href={link.href}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <section className={card}>
        <h2 className={subtitle}>Hacé tu pregunta</h2>
        {!verified ? (
          <form onSubmit={identify}>
            <p className={featureCopy}>
              Verificá tu correo para hacer hasta tres consultas propias. Podés
              usar las preguntas frecuentes todas las veces que quieras.
            </p>
            {!challenge ? (
              <label className={label}>
                Tu correo electrónico
                <input
                  className={control}
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
            ) : (
              <label className={label}>
                Código de verificación
                <input
                  className={control}
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </label>
            )}
            <button className={`${primary} mt-2`} disabled={busy}>
              {challenge ? "Verificar código" : "Recibir código"}
              <Mail size={17} />
            </button>
            {challenge && (
              <button
                className={`${link} mt-[0.7rem] block`}
                type="button"
                onClick={() => {
                  setChallenge("");
                  setCode("");
                  setMessage("");
                }}
              >
                Volver a pedir el código
              </button>
            )}
          </form>
        ) : remaining > 0 ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(question);
            }}
          >
            <label className={label}>
              Tu pregunta
              <textarea
                className={`${control} min-h-24`}
                value={question}
                required
                maxLength={450}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </label>
            <p className={featureCopy}>
              Consultas propias disponibles: {remaining} de 3. Evitá incluir
              datos personales.
            </p>
            <button
              className={`${primary} mt-2`}
              disabled={busy || !question.trim()}
            >
              Consultar
              <ArrowRight size={17} />
            </button>
          </form>
        ) : (
          <>
            <p className={featureCopy}>
              Ya usaste tus tres consultas. Podés continuar con la Oficina de
              Empleo.
            </p>
            <a className={`${primary} mt-2`} href={whatsapp}>
              Continuar por WhatsApp
              <ArrowRight size={17} />
            </a>
          </>
        )}
        <div className={featureStatus} role="status">
          {busy ? "Procesando…" : message}
        </div>
      </section>
    </section>
  );
}
