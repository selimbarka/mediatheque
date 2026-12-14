import { describe, expect, test } from "vitest";
import { z } from "zod";
import { BookInputSchema, isValidIsbn13 } from "./schemas";

const validBook = {
  isbn: "9782253063339",
  title: "Les Fourmis",
  author: "Bernard Werber",
  genre: "roman",
  year: 1991,
};

function fieldErrors(input: unknown) {
  const result = BookInputSchema.safeParse(input);
  if (result.success) throw new Error("La saisie aurait dû être refusée");
  return z.flattenError(result.error).fieldErrors;
}

describe("isValidIsbn13", () => {
  test.each(["9782253063339", "9782625276015", "9782895559795"])("accepte %s", (isbn) => {
    expect(isValidIsbn13(isbn)).toBe(true);
  });

  test("refuse une clé de contrôle fausse", () => {
    expect(isValidIsbn13("9782253063338")).toBe(false);
  });

  test.each(["978225306333", "97822530633391", "978225306333X", ""])("refuse « %s »", (isbn) => {
    expect(isValidIsbn13(isbn)).toBe(false);
  });
});

describe("BookInputSchema", () => {
  test("accepte un livre valide et retire les espaces", () => {
    const result = BookInputSchema.parse({ ...validBook, title: "  Les Fourmis  " });
    expect(result.title).toBe("Les Fourmis");
  });

  test("explique chaque erreur en français", () => {
    expect(
      fieldErrors({ isbn: "123", title: "  ", author: "", genre: "poesie", year: Number.NaN }),
    ).toEqual({
      isbn: ["L'ISBN compte 13 chiffres"],
      title: ["Titre obligatoire"],
      author: ["Auteur obligatoire"],
      genre: ["Genre inconnu"],
      year: ["Année obligatoire"],
    });
  });

  test("signale une clé de contrôle invalide", () => {
    expect(fieldErrors({ ...validBook, isbn: "9782253063338" })).toEqual({
      isbn: ["Clé de contrôle invalide"],
    });
  });

  test("refuse une année hors limites ou décimale", () => {
    expect(fieldErrors({ ...validBook, year: 1200 }).year).toEqual([
      "L'année doit être postérieure à 1450",
    ]);
    expect(fieldErrors({ ...validBook, year: new Date().getFullYear() + 1 }).year).toHaveLength(1);
    expect(fieldErrors({ ...validBook, year: 1991.5 }).year).toEqual([
      "L'année doit être un nombre entier",
    ]);
  });
});
