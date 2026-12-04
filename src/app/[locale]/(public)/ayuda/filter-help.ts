import type {
  HelpDirectoryGuide as Guide,
  HelpDirectoryProps as Props,
} from "@/types/help/directory";
import { foldText } from "@/utils/text/fold";

const fold = (text: string) =>
  foldText(text, "es-AR");

export function filterHelp(
  query: string,
  { guides, questions, terms }: Props,
  cvGuide: Guide,
  cvKeywords: string,
) {
  const words = fold(query.trim()).split(/\s+/).filter(Boolean);
  function matches(text: string) {
    const searchable = fold(text);
    return words.every((word) => searchable.includes(word));
  }
  const guidesFound = guides.filter((guide) =>
    matches([guide.title, guide.action, ...guide.steps].join(" ")),
  );
  return {
    guias:
      words.length && matches([cvGuide.title, cvKeywords].join(" "))
        ? [cvGuide, ...guidesFound]
        : guidesFound,
    preguntas: questions.filter((entry) => matches(entry.join(" "))),
    glosario: terms.filter((entry) => matches(entry.join(" "))),
  };
}
