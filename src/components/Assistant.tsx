"use client";
import { Button, Textarea } from "@/components/ui/Controls";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  ChevronDown,
  ArrowUpRight,
  Mail,
  MessageCircle,
  Send,
} from "lucide-react";
import { featureIntro, featureLayout, featureTitle, primary, secondary } from "./municipal-styles";
import { priorFromChat } from "@/lib/assistant-context";
import { composerKeyAction } from "@/lib/composer-key";
import { AssistantAnswer } from "./AssistantAnswer";
import { suggestions, whatsapp, type Answer } from "@/services/questions";

type Turn = { question: string; answer: Answer };
const officeEmail = "oficinadeempleo@tresdefebrero.gob.ar";

function SuggestedQuestions({
  items,
  busy,
  onAsk,
}: {
  items: readonly string[];
  busy: boolean;
  onAsk: (question: string) => void;
}) {
  return (
    <div role="group" aria-label="Preguntas sugeridas" className="grid gap-1">
      {items.map((item) => (
        <Button
          variant="custom"
          type="button"
          key={item}
          disabled={busy}
          onClick={() => onAsk(item)}
          className="flex min-h-10 items-center justify-between gap-2 rounded-md border border-line bg-white px-3 py-2 text-left text-sm text-navy hover:bg-mint disabled:opacity-60"
        >
          {item}
          <ArrowUpRight size={15} className="shrink-0" aria-hidden />
        </Button>
      ))}
    </div>
  );
}

export default function Assistant({
  compact = false,
  focusRequest = 0,
}: {
  compact?: boolean;
  focusRequest?: number;
}) {
  const composer = useRef<HTMLTextAreaElement>(null);
  const suggestionsId = useId();
  const suggestionsButton = useRef<HTMLButtonElement>(null);
  const [more, setMore] = useState(false);
  const [toast, setToast] = useState<{ message: string; id: number } | null>(
    null,
  );
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);
  function notify(message: string) {
    setToast((previous) => ({ message, id: (previous?.id ?? 0) + 1 }));
  }
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const handoff = cooldownUntil > 0;
  const latestCooldown = useRef(0);
  function applyQuota(data: { handoff?: boolean; retryAfterMs?: number }) {
    const delay =
      data.handoff && Number.isFinite(data.retryAfterMs)
        ? Math.max(0, Math.min(60_000, data.retryAfterMs!))
        : 0;
    const until = delay ? Date.now() + delay : 0;
    latestCooldown.current = until;
    setCooldownUntil(until);
  }
  useEffect(() => {
    if (!cooldownUntil) return;
    const resume = () => {
      if (
        Date.now() >= cooldownUntil &&
        latestCooldown.current === cooldownUntil
      ) {
        latestCooldown.current = 0;
        setCooldownUntil(0);
      }
    };
    const timer = window.setTimeout(
      resume,
      Math.max(0, cooldownUntil - Date.now()),
    );
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("pageshow", resume);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("pageshow", resume);
    };
  }, [cooldownUntil]);
  useEffect(() => {
    if (focusRequest)
      (composer.current ?? suggestionsButton.current)?.focus({
        preventScroll: true,
      });
  }, [focusRequest, handoff]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const session = useRef<Promise<void> | null>(null);
  const sending = useRef(false);
  const transcript = useRef<HTMLDivElement>(null);
  function initialize() {
    if (!session.current)
      session.current = fetch("/api/asistente", { cache: "no-store" })
        .then(async (response) => {
          if (!response.ok) throw new Error();
          const data = await response.json();
          applyQuota(data);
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
    setMore(false);
    setBusy(true);
    setError("");
    try {
      await initialize();
      if (latestCooldown.current > Date.now() && !suggested) return;
      const response = await fetch("/api/asistente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text, prior: priorFromChat(turns) }),
      });
      if (response.status === 429) {
        applyQuota(await response.json());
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
      applyQuota(data);
    } catch {
      setError("No pudimos responderte en este momento. Volvé a intentarlo.");
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }
  function askSuggested(text: string) {
    suggestionsButton.current?.focus();
    void ask(text);
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    void ask(question);
  }
  return (
    <section
      className={
        compact
          ? "flex h-full min-h-0 flex-col text-sm text-navy"
          : featureLayout
      }
    >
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
            ? "flex min-h-0 flex-1 flex-col bg-white"
            : "flex h-[min(75dvh,42rem)] flex-col overflow-hidden rounded-xl border border-line bg-white shadow-sm"
        }
      >
        <div
          ref={transcript}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5"
        >
          {!turns.length && (
            <p className="max-w-lg text-base font-semibold text-navy">
              ¿En qué te puedo ayudar?
            </p>
          )}
          {!turns.length && !more && !busy && (
            <div className="mt-3 mb-4">
              <SuggestedQuestions
                items={suggestions.slice(0, 3)}
                busy={busy}
                onAsk={askSuggested}
              />
            </div>
          )}
          <div
            role="log"
            aria-label="Conversación con el asistente"
            aria-live="polite"
            aria-relevant="additions"
            className="grid gap-4"
          >
            {turns.map((turn, index) => (
              <div
                key={index}
                className="grid gap-2 motion-safe:animate-portal-enter"
              >
                <div className="max-w-[88%] justify-self-end rounded-xl rounded-br-sm bg-navy px-3.5 py-2.5 text-white">
                  <span className="sr-only">Tu pregunta. </span>
                  <span className="whitespace-pre-wrap">{turn.question}</span>
                </div>
                <AssistantAnswer answer={turn.answer} notify={notify} />
              </div>
            ))}
            {busy && (
              <p className="text-sm text-slate-600">Buscando una respuesta…</p>
            )}
          </div>
        </div>
        {error && (
          <p role="alert" className="px-4 py-2 text-sm text-red-800">
            {error}
          </p>
        )}
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="shrink-0"
        >
          {toast && (
            <p
              key={toast.id}
              className="mx-3 mb-1 rounded-md bg-navy px-3 py-2 text-sm text-white shadow-sm motion-safe:animate-portal-enter"
            >
              {toast.message}
            </p>
          )}
        </div>
        <div className="shrink-0 border-t border-line bg-white px-3 sm:px-4">
          <Button
            variant="custom"
            type="button"
            ref={suggestionsButton}
            aria-expanded={more}
            aria-controls={suggestionsId}
            onClick={() => setMore((open) => !open)}
            className="flex min-h-10 items-center gap-1.5 text-sm font-semibold text-blue hover:underline"
          >
            Otras preguntas{" "}
            <ChevronDown
              size={15}
              aria-hidden
              className={more ? "rotate-180" : ""}
            />
          </Button>
          <div
            hidden={!more}
            id={suggestionsId}
            className="max-h-[min(26dvh,13rem)] overflow-y-auto overscroll-contain pb-2"
          >
            {more && (
              <SuggestedQuestions
                items={suggestions}
                busy={busy}
                onAsk={askSuggested}
              />
            )}
          </div>
        </div>
        {handoff ? (
          <section
            className="border-t border-line bg-paper p-4 motion-safe:animate-portal-enter sm:p-5"
            aria-label="Contacto con la Oficina de Empleo"
          >
            <h2 className="text-lg font-semibold">
              También podés hablar con la Oficina de Empleo
            </h2>
            <p className="mt-1 text-sm">
              En un momento podrás escribir otra consulta. Mientras tanto, podés
              elegir una pregunta sugerida o contactar al equipo.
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
          <form
            onSubmit={submit}
            aria-busy={busy}
            className="flex shrink-0 items-end gap-2 border-t border-line bg-white p-3 sm:px-4"
          >
            <label className="min-w-0 flex-1">
              <span className="sr-only">Tu pregunta</span>
              <Textarea
                variant="custom"
                ref={composer}
                required
                enterKeyHint="send"
                onKeyDown={(event) => {
                  const action = composerKeyAction(
                    event.nativeEvent,
                    question,
                    sending.current,
                  );
                  if (action === "native") return;
                  event.preventDefault();
                  if (action === "submit")
                    event.currentTarget.form?.requestSubmit();
                }}
                maxLength={450}
                rows={1}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Escribí tu consulta…"
                className="block max-h-[calc(3lh+1.25rem+2px)] w-full resize-none field-sizing-content overflow-y-auto rounded-lg border border-slate-400 bg-white px-3 py-2.5 text-base leading-6 text-ink"
              />
            </label>
            <Button
              variant="custom"
              disabled={busy || !question.trim()}
              aria-label="Enviar pregunta"
              title="Enviar pregunta"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-navy text-white hover:bg-blue focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-55"
              type="submit"
            >
              <Send size={19} aria-hidden />
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
