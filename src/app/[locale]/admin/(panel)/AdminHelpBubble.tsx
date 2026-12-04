"use client";
import type { AdminGuide } from "@/types/admin/admin-guide-search";
import { Form } from "@/components/ui/FormLayout";
import { Label } from "@/components/ui/Label";
import { Dialog, DialogClose } from "@/components/ui/Dialog";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { Button, Input } from "@/components/ui/Controls";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "@/i18n/navigation";
import { BookOpen, MessageCircleQuestion } from "@/assets/icons";
import { localizeAdminGuides, searchAdminGuides } from "@/lib/admin/admin-guide-search";

export function AdminHelpBubble() {
  const t = useTranslations("adminKnowledge.quickHelp");
  const content = useTranslations("adminKnowledge");
  const guides = localizeAdminGuides(content.raw("guides"));
  const dialog = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null);
  const [question, setQuestion] = useState(""),
    [matches, setMatches] = useState<AdminGuide[] | null>(null),
    [visible, setVisible] = useState(false);
  const path = usePathname();
  useEffect(() => {
    dialog.current?.close();
    setQuestion("");
    setMatches(null);
  }, [path]);
  const here = guides.filter((g) => g.href === path);
  const shortcuts = [
    ...new Set([
      ...here,
      guides.find((g) => g.slug === "mcp")!,
      guides.find((g) => g.slug === "sesiones")!,
    ]),
  ].slice(0, 3);
  return (
    <div className="print:hidden">
      <Button
        variant="custom"
        type="button"
        aria-label={t("open")}
        aria-haspopup="dialog"
        aria-expanded={visible}
        onClick={() => {
          dialog.current?.showModal();
          setVisible(true);
          input.current?.focus();
        }}
        className="fixed right-4 bottom-4 z-30 grid size-12 place-items-center rounded-full border-2 border-white bg-navy text-white shadow-lg hover:bg-blue sm:right-6 sm:bottom-6"
      >
        <MessageCircleQuestion aria-hidden size={24} />
      </Button>
      <Dialog
        ref={dialog}
        aria-labelledby="admin-help-title"
        onClose={() => setVisible(false)}
        className="fixed inset-auto right-2 bottom-2 m-0 max-h-[85dvh] w-[min(26rem,calc(100%-1rem))] max-w-none overflow-y-auto rounded-xl border border-line bg-white p-0 text-navy shadow-xl backdrop:bg-navy/25 sm:right-6 sm:bottom-6"
      >
        <header className="flex items-center justify-between gap-2 bg-mint px-4 py-3">
          <Heading
            as="h2"
            variant="label"
            id="admin-help-title"
            className="flex items-center gap-2"
          >
            <BookOpen size={19} aria-hidden />
            {t("title")}
          </Heading>
          <DialogClose
            label={t("close")}
            size={18}
            className="hover:bg-white"
            onClick={() => dialog.current?.close()}
          />
        </header>
        <div className="space-y-4 p-4 text-sm">
          <Form
            onSubmit={(e) => {
              e.preventDefault();
              if (question.trim())
                setMatches(searchAdminGuides(question, guides).slice(0, 3));
            }}
          >
            <Label variant="emphasized" htmlFor="admin-help-question">
              {t("question")}
            </Label>
            <div className="mt-2 flex gap-2">
              <Input
                variant="custom"
                required
                maxLength={300}
                id="admin-help-question"
                ref={input}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={t("example")}
                className="h-11 min-w-0 grow rounded border border-line px-3"
              />
              <Button variant="filled" type="submit">
                {t("submit")}
              </Button>
            </div>
          </Form>
          {matches === null ? (
            <div>
              <Paragraph weight="semibold" className="mb-2">
                {t("shortcuts")}
              </Paragraph>
              <div className="grid gap-2">
                {shortcuts.map((g) => (
                  <Button
                    variant="custom"
                    key={g.slug}
                    type="button"
                    className="w-fit rounded border border-line px-3 py-2 text-left hover:bg-mint"
                    onClick={() => {
                      setQuestion(g.title);
                      setMatches([g]);
                    }}
                  >
                    {g.title}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div aria-live="polite">
              {matches.length ? (
                <>
                  <Heading as="h3" variant="label">
                    {matches[0].title}
                  </Heading>
                  <ol className="mt-2 list-decimal space-y-2 pl-5">
                    {matches[0].steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                  <div className="mt-3 grid gap-2">
                    {matches.map((g) => (
                      <Link
                        navigation="native"
                        key={g.slug}
                        href={"/admin/conocimiento#" + g.slug}
                        className="font-semibold underline"
                        onClick={() => dialog.current?.close()}
                      >
                        {g.title}
                      </Link>
                    ))}
                  </div>
                </>
              ) : (
                <Paragraph>{t("empty")}</Paragraph>
              )}
            </div>
          )}
          <Link
            href="/admin/conocimiento"
            className="block border-t border-line pt-3 font-semibold underline"
            onClick={() => dialog.current?.close()}
          >
            {t("viewAll")}
          </Link>
        </div>
      </Dialog>
    </div>
  );
}
