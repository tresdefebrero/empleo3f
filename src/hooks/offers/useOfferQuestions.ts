"use client";

import { maxOfferQuestions, optionTypes } from "@/constants/application";
import type { DraftField, OfferQuestionDraft } from "@/types/offers/editor";
import type { Job } from "@/types/offers/offer";
import { useMemo, useRef, useState } from "react";

const blankQuestion: DraftField = {
  label: "",
  type: "text",
  required: false,
  choices: "",
};

export function useOfferQuestions(initial: Job["fields"] = []) {
  const [questions, setQuestions] = useState<OfferQuestionDraft[]>(() =>
    initial.map(({ options, ...field }, id) => ({
      ...field,
      id,
      choices: options?.join("\n") ?? "",
    })),
  );
  const nextId = useRef(initial.length);
  const fields = useMemo<Job["fields"]>(
    () => questions.map(({ id, choices, ...field }) => {
      const hasOptions =
        optionTypes.has(field.type) ||
        (field.type === "checkbox" && choices.trim().length > 0);
      if (!hasOptions) return field;

      const options = choices
        .split("\n")
        .map((choice) => choice.trim())
        .filter(Boolean);
      return { ...field, options };
    }),
    [questions],
  );

  function add(preset?: DraftField) {
    const id = nextId.current++;
    setQuestions((current) => {
      if (current.length >= maxOfferQuestions) return current;
      if (preset) {
        const label = preset.label.toLowerCase();
        if (current.some((field) => field.label.toLowerCase() === label))
          return current;
      }
      return [...current, { ...(preset ?? blankQuestion), id }];
    });
  }

  function update(id: number, patch: Partial<DraftField>) {
    setQuestions((current) =>
      current.map((field) => field.id === id ? { ...field, ...patch } : field),
    );
  }

  function remove(id: number) {
    setQuestions((current) => current.filter((field) => field.id !== id));
  }

  return { questions, fields, add, update, remove };
}
