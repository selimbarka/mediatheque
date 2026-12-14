import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { useSearchParams } from "react-router";
import { ErrorView } from "@/shared/ui/ErrorView";
import { Panel } from "@/shared/ui/Panel";
import { Spinner } from "@/shared/ui/Spinner";
import { bookQueries } from "../api/queries";
import { BookGrid } from "../components/BookGrid";
import { CatalogFilters } from "../components/CatalogFilters";
import { Pagination } from "../components/Pagination";
import { DEFAULT_PARAMS, parseCatalogSearch, type CatalogSearchChanges } from "../search";

export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const search = parseCatalogSearch(params);
  const { data, error, isPending, isError, isPlaceholderData, refetch } = useQuery(
    bookQueries.list(search),
  );

  function changeSearch(changes: CatalogSearchChanges, { replace = false } = {}) {
    setParams(
      (prev) => {
        for (const [key, value] of Object.entries(changes)) {
          if (value === undefined || value === "" || value === DEFAULT_PARAMS[key]) {
            prev.delete(key);
          } else {
            prev.set(key, value);
          }
        }
        return prev;
      },
      { replace },
    );
  }

  return (
    <Panel title="Catalogue">
      <CatalogFilters search={{ ...search, q: params.get("q") ?? "" }} onChange={changeSearch} />
      {isPending ? (
        <Spinner />
      ) : isError ? (
        <ErrorView error={error} onRetry={() => void refetch()} />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {data.items} livre{data.items > 1 ? "s" : ""}
          </p>
          <div className={cn("transition-opacity", isPlaceholderData && "opacity-50")}>
            <BookGrid books={data.data} />
          </div>
          <Pagination
            page={search.page}
            pages={data.pages}
            onChange={(page) => changeSearch({ page: String(page) })}
          />
        </>
      )}
    </Panel>
  );
}
