import { Button, Input } from "@/components/ui/Controls";
import { useLayoutEffect, useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  maxScreeningQuestions,
  maxScreeningQuestionLength,
} from "@/lib/proposal-requirements";

export function ScreeningQuestionEditor() {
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
    <fieldset
      data-help="screeningQuestions"
      className="rounded-lg border border-line p-4"
    >
      <legend className="px-1 text-sm font-semibold text-navy">
        Preguntas para quienes se postulen{" "}
        <span className="font-normal">(opcional)</span>
      </legend>
      <p className="text-sm text-slate-600">
        Escribí las preguntas que querés hacer sobre el puesto. Podés agregar
        hasta {maxScreeningQuestions}.
      </p>
      <ol className="space-y-3">
        {questions.map((id, index) => (
          <li key={id} className="mt-3">
            <label
              className="mb-1 block text-sm font-semibold text-navy"
              htmlFor={"screening-" + id}
            >
              Pregunta {index + 1}
            </label>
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
                variant="custom"
                type="button"
                aria-label={"Quitar pregunta " + (index + 1)}
                onClick={() => remove(id, index)}
                className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg border border-line px-3 text-sm text-navy hover:bg-paper"
              >
                <Trash2 size={16} aria-hidden />
                <span className="sr-only sm:not-sr-only">Quitar</span>
              </Button>
            </div>
          </li>
        ))}
      </ol>
      <Button
        variant="custom"
        type="button"
        ref={addButton}
        disabled={questions.length >= maxScreeningQuestions}
        onClick={add}
        className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-navy px-3 text-sm font-semibold text-navy hover:bg-mint disabled:opacity-50"
      >
        <Plus size={16} aria-hidden />
        Agregar pregunta
      </Button>
    </fieldset>
  );
}
