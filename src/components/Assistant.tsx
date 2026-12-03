"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Mail, MessageCircle, Send } from "lucide-react";
import {
  featureIntro,
  featureLayout,
  featureTitle,
  primary,
  secondary,
} from "./municipal-styles";
import { suggestions, whatsapp, type Answer } from "@/services/questions";

type Turn = { question: string; answer: Answer };
const officeEmail = "oficinadeempleo@tresdefebrero.gob.ar";

export default function Assistant({
  compact = false,
  expanded = false,
}: {
  compact?: boolean;
  expanded?: boolean;
}) {
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [handoff, setHandoff] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const session = useRef<Promise<boolean> | null>(null);
  const sending = useRef(false);
  const transcript = useRef<HTMLDivElement>(null);
  function initialize() {
    if (!session.current)
      session.current = fetch("/api/asistente", { cache: "no-store" })
        .then(async (response) => {
          if (!response.ok) throw new Error();
          const data = await response.json();
          const contact = data.handoff === true;
          if (contact) setHandoff(true);
          return contact;
        })
        .catch((err) => {
          session.current = null;
          throw err;
        });
    return session.current;
  }
  useEffect(() => {
    void initialize().catch(() => {});
  }, []);
  useEffect(() => {
    if (transcript.current)
      transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [turns, busy, handoff]);
  async function ask(raw: string) {
    const text = raw.trim();
    const suggested = suggestions.some((item) => item === text);
    if (!text || (handoff && !suggested) || sending.current) return;
    sending.current = true;
    setBusy(true);
    setError("");
    try {
      if ((await initialize()) && !suggested) return;
      const response = await fetch("/api/asistente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
      });
      if (response.status === 429) {
        setHandoff(true);
        return;
      }
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (
        typeof data.answer?.text !== "string" ||
        !Array.isArray(data.answer.links)
      )
        throw new Error();
      setTurns((previous) => [
        ...previous,
        { question: text, answer: data.answer },
      ]);
      setQuestion((current) => (current.trim() === text ? "" : current));
      if (data.handoff === true) setHandoff(true);
    } catch {
      setError("No pudimos responderte en este momento. Volvé a intentarlo.");
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    void ask(question);
  }
  return (
    <section className={compact ? "text-sm text-navy" : featureLayout}>
      {!compact && (
        <header>
          <MessageCircle size={30} aria-hidden className="mb-3" />
          <h1 className={featureTitle}>Asistente de empleo</h1>
          <p className={featureIntro}>
            Consultá sobre las ofertas de Tres de Febrero, las postulaciones y
            las alertas de empleo.
          </p>
        </header>
      )}
      <div
        className={
          compact
            ? "flex min-h-full flex-col bg-white"
            : "overflow-hidden rounded-xl border border-line bg-white shadow-sm"
        }
      >
        <div
          ref={transcript}
          role="log"
          aria-label="Conversación con el asistente"
          aria-live="polite"
          aria-relevant="additions"
          className={
            "grid content-start gap-4 overflow-y-auto overscroll-contain p-4 sm:p-5 " +
            (expanded
              ? "max-h-[min(58dvh,38rem)]"
              : compact
                ? "max-h-[min(40dvh,27rem)]"
                : "max-h-[50dvh]")
          }
        >
          {!turns.length && (
            <p className="max-w-lg text-base font-semibold text-navy">
              ¿En qué te puedo ayudar?
            </p>
          )}
          {turns.map((turn, index) => (
            <div
              key={index}
              className="grid gap-2 motion-safe:animate-portal-enter"
            >
              <div className="max-w-[88%] justify-self-end rounded-xl rounded-br-sm bg-navy px-3.5 py-2.5 text-white">
                <span className="sr-only">Tu pregunta. </span>
                {turn.question}
              </div>
              <div className="max-w-[94%] justify-self-start rounded-xl rounded-bl-sm bg-mint px-3.5 py-2.5 text-ink">
                <p className="whitespace-pre-line">
                  <span className="sr-only">Respuesta del asistente. </span>
                  {turn.answer.text}
                </p>
                {turn.answer.links.length > 0 && (
                  <ul className="mt-2 space-y-1.5">
                    {turn.answer.links.map((item, i) => (
                      <li key={i}>
                        <a
                          href={item.href}
                          className="font-semibold text-blue underline underline-offset-2"
                        >
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
          {busy && (
            <p className="text-sm text-slate-600">Buscando una respuesta…</p>
          )}
        </div>
        <details
          key={turns.length ? "conversation" : "start"}
          open={!turns.length}
          className="px-4 pb-3 sm:px-5"
        >
          <summary className="mb-2 w-fit cursor-pointer text-sm font-semibold text-navy">
            Preguntas frecuentes
          </summary>
          <div className="grid gap-1" aria-label="Preguntas frecuentes">
            {suggestions.map((item) => (
              <button
                type="button"
                key={item}
                disabled={busy}
                onClick={() => void ask(item)}
                className="flex min-h-10 items-center justify-between gap-2 rounded-md border border-line px-3 py-2 text-left text-sm text-navy hover:bg-mint disabled:opacity-60"
              >
                {item}
                <ArrowUpRight size={15} className="shrink-0" aria-hidden />
              </button>
            ))}
          </div>
        </details>
        {error && (
          <p role="alert" className="px-4 py-2 text-sm text-red-800">
            {error}
          </p>
        )}
        {handoff ? (
          <section
            className="border-t border-line bg-paper p-4 motion-safe:animate-portal-enter sm:p-5"
            aria-label="Contacto con la Oficina de Empleo"
          >
            <h2 className="text-lg font-semibold">
              Continuá con la Oficina de Empleo
            </h2>
            <p className="mt-1 text-sm">
              El equipo puede orientarte por WhatsApp o correo electrónico.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={whatsapp} className={primary}>
                <MessageCircle size={16} aria-hidden />
                WhatsApp
              </a>
              <a href={"mailto:" + officeEmail} className={secondary}>
                <Mail size={16} aria-hidden />
                Enviar correo
              </a>
            </div>
          </section>
        ) : (
          <>
            <form
              onSubmit={submit}
              aria-busy={busy}
              className="mt-auto border-t border-line p-4 sm:p-5"
            >
              <label className="block text-sm font-semibold text-navy">
                Tu pregunta
                <textarea
                  required
                  maxLength={450}
                  rows={2}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Escribí tu consulta sobre empleo…"
                  className="mt-1.5 block w-full resize-y rounded-lg border border-slate-400 bg-white px-3 py-2 text-base font-normal text-ink"
                />
              </label>
              <button
                disabled={busy || !question.trim()}
                className={primary + " mt-3"}
                type="submit"
              >
                {busy ? "Consultando…" : "Consultar"}
                <Send size={16} aria-hidden />
              </button>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
