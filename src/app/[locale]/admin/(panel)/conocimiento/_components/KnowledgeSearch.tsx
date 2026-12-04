import { Search } from "@/assets/icons";
import { Button } from "@/components/ui/Controls";
import { Form } from "@/components/ui/FormLayout";
import { Label } from "@/components/ui/Label";
import { SearchInput } from "@/components/ui/search";
import { useFollowKnowledgeHash } from "@/hooks/admin/useKnowledgeNavigation";
import { useKnowledgeStore } from "@/hooks/admin/useKnowledgeStore";
import { useDebouncedSearch } from "@/hooks/search/useDebouncedSearch";
import { useTranslations } from "next-intl";
import { useId } from "react";

export function KnowledgeSearch() {
  const t = useTranslations("adminKnowledge");
  const id = useId();
  const setQuery = useKnowledgeStore((state) => state.setQuery);
  const search = useDebouncedSearch("", setQuery);
  useFollowKnowledgeHash(search.flush);

  return (
    <Form
      variant="search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        search.flush();
      }}
    >
      <Label variant="emphasized" htmlFor={id}>
        {t("searchLabel")}
      </Label>
      <div className="mt-2 flex max-w-2xl">
        <div className="relative grow">
          <Search aria-hidden size={17} className="absolute left-3 top-3.5" />
          <SearchInput
            variant="custom"
            id={id}
            clearLabel={t("clearSearch")}
            search={search}
            placeholder={t("searchPlaceholder")}
            className="h-11 w-full rounded-l border border-line bg-white pr-10 pl-10 [&::-webkit-search-cancel-button]:hidden"
          />
        </div>
        <Button variant="filled" type="submit" className="rounded-l-none">
          {t("search")}
        </Button>
      </div>
    </Form>
  );
}
