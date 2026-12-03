"use client";
import { Form } from "@/components/ui/FormLayout";
import { Label } from "@/components/ui/Label";
import { officeEmail, whatsapp } from "@/constants/office";
import { featureLayout } from "@/constants/ui/municipal";
import { suggestions } from "@/constants/assistant/questions";

import { flipChevron } from "@/assets/animations/svg-motion";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { Button, Textarea } from "@/components/ui/Controls";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  ChevronDown,
  ArrowUpRight,
  Mail,
  MessageCircle,
  Send,
} from "@/assets/icons";

import { priorFromChat } from "@/lib/assistant-context";
import { composerKeyAction } from "@/lib/composer-key";
import { AssistantAnswer } from "./AssistantAnswer";
import { type Answer } from "@/services/questions";

type Turn = { question: string; answer: Answer };

function SuggestedQuestions({
  items,
  busy,
  onAsk,
}: {
  items: readonly string[];
  busy: boolean;
  onAsk: (question: string) => void;
}) {
  const t = useTranslations("assistant");
  return (
    <div role="group" aria-label={t("suggestions")} className="grid gap-1">
      {items.map((item) => (
        <Button
          variant="compact"
          type="button"
          key={item}
          disabled={busy}
          onClick={() => onAsk(item)}
          className="justify-between! py-2 text-left font-medium!"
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
  const t = useTranslations("assistant");
  const section = useTranslations("seo.sections.assistant");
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
      setError(t("error"));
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
          <Heading as="h1" variant="feature">
            {section("title")}
          </Heading>
          <Paragraph variant="intro">{t("intro")}</Paragraph>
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
            <Paragraph className="max-w-lg text-base font-semibold text-navy">
              {t("greeting")}
            </Paragraph>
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
            aria-label={t("conversation")}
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
                  <span className="sr-only">
                    {t("yourQuestionAnnouncement")}{" "}
                  </span>
                  <span className="whitespace-pre-wrap">{turn.question}</span>
                </div>
                <AssistantAnswer answer={turn.answer} notify={notify} />
              </div>
            ))}
            {busy && <Paragraph variant="muted">{t("loading")}</Paragraph>}
          </div>
        </div>
        {error && (
          <Paragraph role="alert" variant="error" className="px-4 py-2">
            {error}
          </Paragraph>
        )}
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="shrink-0"
        >
          {toast && (
            <Paragraph
              key={toast.id}
              className="mx-3 mb-1 rounded-md bg-navy px-3 py-2 text-sm text-white shadow-sm motion-safe:animate-portal-enter"
            >
              {toast.message}
            </Paragraph>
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
            {t("moreQuestions")}{" "}
            <ChevronDown
              size={15}
              aria-hidden
              className={more ? flipChevron : ""}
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
            aria-label={t("contact")}
          >
            <Heading as="h2" className="text-lg font-semibold">
              {t("contactTitle")}
            </Heading>
            <Paragraph className="mt-1 text-sm">{t("contactHint")}</Paragraph>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link navigation="native" href={whatsapp} variant="primary">
                <MessageCircle size={16} aria-hidden />
                WhatsApp
              </Link>
              <Link
                navigation="native"
                href={"mailto:" + officeEmail}
                variant="secondary"
              >
                <Mail size={16} aria-hidden />
                {t("email")}
              </Link>
            </div>
          </section>
        ) : (
          <Form
            onSubmit={submit}
            aria-busy={busy}
            className="flex shrink-0 items-end gap-2 border-t border-line bg-white p-3 sm:px-4"
          >
            <Label className="min-w-0 flex-1">
              <span className="sr-only">{t("yourQuestion")}</span>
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
                placeholder={t("placeholder")}
                className="block max-h-[calc(3lh+1.25rem+2px)] w-full resize-none field-sizing-content overflow-y-auto rounded-lg border border-slate-400 bg-white px-3 py-2.5 text-base leading-6 text-ink"
              />
            </Label>
            <Button
              variant="icon"
              disabled={busy || !question.trim()}
              aria-label={t("send")}
              title={t("send")}
              className="size-11! bg-navy text-white hover:bg-blue disabled:opacity-55"
              type="submit"
            >
              <Send size={19} aria-hidden />
            </Button>
          </Form>
        )}
      </div>
    </section>
  );
}
