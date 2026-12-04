"use client";
import { Label } from "@/components/ui/Label";
import { Link } from "@/components/ui/Link";
import { Paragraph } from "@/components/ui/Typography";
import { useToast } from "@/hooks/feedback/useToast";
import { useProgressiveReply } from "@/hooks/assistant/useProgressiveReply";
import { useTranslations } from "next-intl";
import { Button, Input } from "@/components/ui/Controls";

import { ArrowUpRight, Copy } from "@/assets/icons";
import { useId, useRef } from "react";

import type {
  AssistantAnswerProps,
  CopyDetail,
} from "@/types/assistant/client";

function CopyField({ label, value }: CopyDetail) {
  const t = useTranslations("assistant");
  const notify = useToast();
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      notify({ tone: "success", message: t("copied") });
    } catch {
      input.current?.focus();
      input.current?.select();
      notify({ tone: "info", message: t("manualCopy") });
    }
  }
  return (
    <div>
      <Label
        htmlFor={id}
        className="mb-1 block text-xs font-semibold text-navy"
      >
        {label}
      </Label>
      <div className="flex min-w-0 items-stretch rounded-md border border-line bg-white focus-within:border-blue">
        <Input
          variant="custom"
          id={id}
          ref={input}
          type="text"
          readOnly
          value={value}
          className="min-h-10 min-w-0 flex-1 rounded-l-md bg-transparent px-2.5 py-2 text-sm font-normal text-ink"
        />
        <Button
          variant="custom"
          type="button"
          aria-label={t("copy") + label}
          onClick={copy}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-r-md border-l border-line px-2.5 text-xs font-semibold text-blue hover:bg-paper"
        >
          <Copy size={14} aria-hidden />
          {t("copy")}
        </Button>
      </div>
    </div>
  );
}

export function AssistantAnswer({ answer }: AssistantAnswerProps) {
  const t = useTranslations("assistant");
  const reply = useProgressiveReply(answer.text);
  return (
    <div className="w-fit min-w-0 max-w-[95%] justify-self-start rounded-xl rounded-bl-sm bg-mint px-3.5 py-2.5 text-ink">
      <Paragraph variant="reading" className="whitespace-pre-line [overflow-wrap:anywhere]">
        <span className="sr-only">{t("answerAnnouncement")} {answer.text}</span>
        <span aria-hidden="true">{reply.text}</span>
      </Paragraph>
      {reply.complete && answer.links.length > 0 && (
        <ul className="mt-3 divide-y divide-line overflow-hidden rounded-md border border-line bg-white">
          {answer.links.map((item, index) => (
            <li key={item.href + index}>
              <Link
                navigation="native"
                href={item.href}
                className="group flex items-start justify-between gap-2 px-3 py-2.5 hover:bg-paper focus-visible:outline-offset-[-3px]"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-blue underline-offset-2 group-hover:underline [overflow-wrap:anywhere]">
                    {item.label}
                  </span>
                  {item.detail && (
                    <span className="mt-0.5 block text-xs leading-relaxed text-slate-700 [overflow-wrap:anywhere]">
                      {item.detail}
                    </span>
                  )}
                </span>
                <ArrowUpRight
                  size={15}
                  aria-hidden
                  className="mt-0.5 shrink-0 text-blue"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {reply.complete && answer.copies?.length ? (
        <div className="mt-3 grid gap-2">
          {answer.copies.map((item, i) => (
            <CopyField key={item.label + i} {...item} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
