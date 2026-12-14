import { describe, expect, test } from "vitest";
import { DEFAULT_PARAMS, parseCatalogSearch } from "./search";

const parse = (query: string) => parseCatalogSearch(new URLSearchParams(query));

describe("parseCatalogSearch", () => {
  test("une URL vide donne les valeurs par défaut", () => {
    expect(parse("")).toEqual({ q: "", genre: "tous", sort: "title", page: 1 });
  });

  test("remplace chaque valeur invalide par sa valeur par défaut", () => {
    expect(parse("genre=poesie&page=-3&sort=prix")).toEqual({
      q: "",
      genre: "tous",
      sort: "title",
      page: 1,
    });
    expect(parse("page=abc").page).toBe(1);
    expect(parse("page=1.5").page).toBe(1);
  });

  test("garde les valeurs valides et convertit la page en nombre", () => {
    expect(parse("q=%20dune%20&genre=sf&sort=-year&page=2")).toEqual({
      q: "dune",
      genre: "sf",
      sort: "-year",
      page: 2,
    });
  });
});

describe("DEFAULT_PARAMS", () => {
  test("contient les valeurs par défaut sous forme de chaînes", () => {
    expect(DEFAULT_PARAMS).toEqual({ q: "", genre: "tous", sort: "title", page: "1" });
  });
});
