import type { PriorTurn } from "@/types/assistant/contracts";
import { assistantPrior } from "@/schemas/assistant/prior";
import { maxOffers, validId } from "@/constants/assistant/context";
import { offerIdFromSegment } from "@/lib/offers/public-paths";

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
        const segment = /^\/ofertas\/([a-zA-Z0-9_-]+)(?:\/postular)?$/.exec(
          href,
        )?.[1];
        if (!segment) return [];
        // Older replies link directly to demo IDs whose suffix resembles a slug.
        const id = /^demo-local-oferta-\d+$/.test(segment)
          ? segment
          : offerIdFromSegment(segment);
        return validId.test(id) ? [id] : [];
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
  const parsed = assistantPrior.safeParse(value);
  if (!parsed.success) return null;
  return parsed.data
    .filter(({ question }) => canShareAssistantText(question))
    .map(({ question, offerIds }) => ({
      question,
      offerIds: offerIds.map((id) => (publicIds.has(id) ? id : "")),
    }));
}
