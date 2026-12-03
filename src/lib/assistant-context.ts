import { validId, maxOffers } from "@/constants/assistant/context";

export type PriorTurn = { question: string; offerIds: string[] };

export function canShareAssistantText(question: string) {
  // Do not repeat contact details, credentials, personal identifiers or private links.
  return !/@|https?:\/\/|www\.|(?:\d[\s().+-]*){7}|\b(?:mi (?:nombre|dirección|domicilio|clave|contraseña|dni|cuil|cuit)|me llamo|vivo en|my (?:name|address|password)|bearer\s+\S+)/iu.test(
    question,
  );
}

export function priorFromChat(
  turns: readonly { question: string; answer: { links: { href: string }[] } }[],
): PriorTurn[] {
  return turns
    .slice(-3)
    .filter((turn) => canShareAssistantText(turn.question))
    .map((turn) => {
      const ids = turn.answer.links.flatMap(({ href }) => {
        const match = /^\/ofertas\/([a-zA-Z0-9_-]{1,128})(?:\/postular)?$/.exec(
          href,
        );
        return match ? [match[1]] : [];
      });
      return {
        question: turn.question,
        offerIds: [...new Set(ids)].slice(0, maxOffers),
      };
    });
}

// Older clients can omit context. Only identifiers from the current public catalog survive.
export function readPrior(
  value: unknown,
  publicIds: ReadonlySet<string>,
): PriorTurn[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 3) return null;
  const result: PriorTurn[] = [];
  for (const item of value) {
    if (
      !item ||
      typeof item !== "object" ||
      Array.isArray(item) ||
      Object.keys(item).some(
        (key) => key !== "question" && key !== "offerIds",
      ) ||
      typeof item.question !== "string" ||
      !item.question.trim() ||
      item.question.length > 450 ||
      !Array.isArray(item.offerIds) ||
      item.offerIds.length > maxOffers ||
      !item.offerIds.every(
        (id: unknown) => typeof id === "string" && validId.test(id),
      )
    )
      return null;
    if (canShareAssistantText(item.question)) {
      const ids = (item.offerIds as string[]).map((id) =>
        publicIds.has(id) ? id : "",
      );
      result.push({ question: item.question.trim(), offerIds: ids });
    }
  }
  return result;
}
