import { Fieldset } from "@/components/ui/FormLayout";
import { Label, Legend } from "@/components/ui/Label";
import { Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { Button, Input } from "@/components/ui/Controls";
import { useLayoutEffect, useRef, useState } from "react";
import {
  maxScreeningQuestions,
  maxScreeningQuestionLength,
} from "@/constants/proposals";
import { Plus, Trash2 } from "@/assets/icons";

export function ScreeningQuestionEditor() {
  const t = useTranslations("screeningQuestions");
  const [questions, setQuestions] = useState<number[]>([]);
  const nextId = useRef(0);
  const addButton = useRef<HTMLButtonElement>(null);
  const target = useRef<number | "add" | null>(null);
  const inputs = useRef(new Map<number, HTMLInputElement>());
  useLayoutEffect(() => {
    if (target.current === "add") addButton.current?.focus();
    else if (typeof target.current === "number")
      inputs.current.get(target.current)?.focus();
    target.current = null;
  }, [questions]);
  function add() {
    if (questions.length >= maxScreeningQuestions) return;
    const id = nextId.current++;
    target.current = id;
    setQuestions((previous) => [...previous, id]);
  }
  function remove(id: number, index: number) {
    target.current = questions[index + 1] ?? questions[index - 1] ?? "add";
    setQuestions((previous) => previous.filter((value) => value !== id));
  }
  return (
    <Fieldset
      data-help="screeningQuestions"
      className="rounded-lg border border-line p-4"
    >
      <Legend className="px-1 text-sm font-semibold text-navy">
        {t("legend")} <span className="font-normal">{t("optional")}</span>
      </Legend>
      <Paragraph variant="small" tone="muted">
        {t("hint", { max: maxScreeningQuestions })}
      </Paragraph>
      <ol className="space-y-3">
        {questions.map((id, index) => (
          <li key={id} className="mt-3">
            <Label
              className="mb-1 block text-sm font-semibold text-navy"
              htmlFor={"screening-" + id}
            >
              {t("question", { number: index + 1 })}
            </Label>
            <div className="flex items-start gap-2">
              <Input
                variant="rounded"
                ref={(node) => {
                  if (node) inputs.current.set(id, node);
                  else inputs.current.delete(id);
                }}
                id={"screening-" + id}
                name="screeningQuestions"
                required
                maxLength={maxScreeningQuestionLength}
                className="flex-1"
              />
              <Button
                variant="compact"
                type="button"
                aria-label={t("removeQuestion", { number: index + 1 })}
                onClick={() => remove(id, index)}
                className="min-h-11 shrink-0"
              >
                <Trash2 size={16} aria-hidden />
                <span className="sr-only sm:not-sr-only">{t("remove")}</span>
              </Button>
            </div>
          </li>
        ))}
      </ol>
      <Button
        variant="compact"
        type="button"
        ref={addButton}
        disabled={questions.length >= maxScreeningQuestions}
        onClick={add}
        className="mt-3 min-h-11"
      >
        <Plus size={16} aria-hidden />
        {t("add")}
      </Button>
    </Fieldset>
  );
}
