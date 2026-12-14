import { inputClassName } from "@/shared/ui/Field";
import { GENRES, GENRE_LABELS } from "../api/schemas";
import { SORTS, SORT_LABELS, type CatalogSearch, type CatalogSearchChanges } from "../search";

type CatalogFiltersProps = {
  search: CatalogSearch;
  onChange: (changes: CatalogSearchChanges, options?: { replace?: boolean }) => void;
};

export function CatalogFilters({ search, onChange }: CatalogFiltersProps) {
  return (
    <div className="flex flex-wrap gap-4">
      <label className="grid gap-1 text-sm font-medium">
        <span>Titre</span>
        <input
          type="search"
          className={inputClassName}
          value={search.q}
          onChange={(event) => onChange({ q: event.target.value, page: "1" }, { replace: true })}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        <span>Genre</span>
        <select
          className={inputClassName}
          value={search.genre}
          onChange={(event) => onChange({ genre: event.target.value, page: "1" })}
        >
          <option value="tous">Tous les genres</option>
          {GENRES.map((genre) => (
            <option key={genre} value={genre}>
              {GENRE_LABELS[genre]}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm font-medium">
        <span>Tri</span>
        <select
          className={inputClassName}
          value={search.sort}
          onChange={(event) => onChange({ sort: event.target.value, page: "1" })}
        >
          {SORTS.map((sort) => (
            <option key={sort} value={sort}>
              {SORT_LABELS[sort]}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
