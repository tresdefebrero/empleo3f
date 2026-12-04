"use client";
import { Form } from "@/components/ui/FormLayout";
import { Label } from "@/components/ui/Label";
import { officeEmail, whatsapp } from "@/constants/office";
import { suggestions } from "@/constants/assistant/questions";

import { flipChevron } from "@/assets/animations/svg-motion";
import { Link } from "@/components/ui/Link";
import { Card } from "@/components/ui/Card";
import { PageContainer } from "@/components/ui/PageContainer";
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

import { useAssistantChat } from "@/hooks/assistant/useAssistantChat";
import { AssistantProvider } from "@/providers/assistant/AssistantProvider";
import type {
  AssistantProps,
  SuggestedQuestionsProps,
} from "@/types/assistant/client";
import { composerKeyAction } from "./composer-key";
import { AssistantAnswer } from "./AssistantAnswer";

function SuggestedQuestions({
  items,
  busy,
  onAsk,
}: SuggestedQuestionsProps) {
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

export default function Assistant(props: AssistantProps) {
  return (
    <AssistantProvider>
      <AssistantConversation {...props} />
    </AssistantProvider>
  );
}

function AssistantQuestion({ text }: { text: string }) {
  const t = useTranslations("assistant");
  return (
    <div className="max-w-[88%] justify-self-end rounded-xl rounded-br-sm bg-navy px-3.5 py-2.5 text-white">
      <span className="sr-only">{t("yourQuestionAnnouncement")} </span>
      <span className="whitespace-pre-wrap">{text}</span>
    </div>
  );
}

function AssistantConversation({
  compact = false,
  focusRequest = 0,
}: AssistantProps) {
  const t = useTranslations("assistant");
  const section = useTranslations("seo.sections.assistant");
  const composer = useRef<HTMLTextAreaElement>(null);
  const suggestionsId = useId();
  const suggestionsButton = useRef<HTMLButtonElement>(null);
  const [more, setMore] = useState(false);
  const { question, turns, pendingQuestion, setQuestion, ask, handoff, busy, failed, isSending } =
    useAssistantChat(t("error"));
  const transcript = useRef<HTMLDivElement>(null);
  const conversation = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (focusRequest)
      (composer.current ?? suggestionsButton.current)?.focus({
        preventScroll: true,
      });
  }, [focusRequest, handoff]);
  useEffect(() => {
    if (transcript.current)
      transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [turns, busy, handoff]);
  useEffect(() => {
    if (!transcript.current || !conversation.current) return;
    const panel = transcript.current;
    const observer = new ResizeObserver(() => {
      if (panel.scrollHeight - panel.scrollTop - panel.clientHeight < 100)
        panel.scrollTop = panel.scrollHeight;
    });
    observer.observe(conversation.current);
    return () => observer.disconnect();
  }, []);
  function askSuggested(text: string) {
    suggestionsButton.current?.focus();
    if (ask(text)) setMore(false);
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    if (ask(question)) setMore(false);
  }
  return (
    <PageContainer
      as="section"
      constrained={false}
      variant={compact ? "page" : "feature"}
      className={
        compact ? "flex h-full min-h-0 flex-col text-sm text-navy" : undefined
      }
    >
      {!compact && (
        <header>
          <MessageCircle size={30} aria-hidden className="mb-3" />
          <Heading as="h1" variant="page">
            {section("title")}
          </Heading>
          <Paragraph variant="lead" className="mt-[0.9rem] mb-[1.8rem]">{t("intro")}</Paragraph>
        </header>
      )}
      <Card
        as="div"
        variant={compact ? "plain" : "clipped"}
        className={
          compact
            ? "flex min-h-0 flex-1 flex-col bg-white"
            : "flex h-[min(75dvh,42rem)] flex-col shadow-sm"
        }
      >
        <div
          ref={transcript}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5"
        >
          {!turns.length && (
            <Paragraph tone="brand" weight="semibold" className="max-w-lg">
              {t("greeting")}
            </Paragraph>
          )}
          {!turns.length && !more && !busy && (
            <div className="mt-3 mb-4">
              <SuggestedQuestions
                items={suggestions.slice(0, 3)}
                busy={busy || handoff}
                onAsk={askSuggested}
              />
            </div>
          )}
          <div
            ref={conversation}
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
                <AssistantQuestion text={turn.question} />
                <AssistantAnswer answer={turn.answer} />
              </div>
            ))}
            {pendingQuestion && (
              <div className="grid gap-2">
                <AssistantQuestion text={pendingQuestion} />
                <Paragraph
                  role="status"
                  variant="small"
                  tone="muted"
                  className="w-fit rounded-xl rounded-bl-sm bg-mint px-3.5 py-2.5 motion-safe:animate-pulse"
                >
                  {t("loading")}
                </Paragraph>
              </div>
            )}
          </div>
        </div>
        {failed && (
          <Paragraph role="alert" variant="small" tone="danger" className="px-4 py-2">
            {t("error")}
          </Paragraph>
        )}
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
                busy={busy || handoff}
                onAsk={askSuggested}
              />
            )}
          </div>
        </div>
        {handoff && (
          <section
            className="border-t border-line bg-paper p-4 motion-safe:animate-portal-enter sm:p-5"
            aria-label={t("contact")}
          >
            <Heading as="h2" variant="small">
              {t("contactTitle")}
            </Heading>
            <Paragraph variant="small" className="mt-1">{t("contactHint")}</Paragraph>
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
        )}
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
                  isSending(),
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
            disabled={busy || handoff || !question.trim()}
            aria-label={t("send")}
            title={t("send")}
            className="size-11! bg-navy text-white hover:bg-blue disabled:opacity-55"
            type="submit"
          >
            <Send size={19} aria-hidden />
          </Button>
        </Form>
      </Card>
    </PageContainer>
  );
}
