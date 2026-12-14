import { readFileSync } from "node:fs";
import { z } from "zod";
import { BookSchema } from "../src/features/books/api/schemas.ts";

const file = process.argv[2] ?? "db.json";
const db: { books?: unknown[] } = JSON.parse(readFileSync(file, "utf8"));
const books = db.books ?? [];

let refused = 0;
books.forEach((book, index) => {
  const result = BookSchema.safeParse(book);
  if (!result.success) {
    refused += 1;
    console.log(`Livre n°${index + 1} refusé :`);
    console.log(z.prettifyError(result.error));
    console.log();
  }
});

console.log(`${file} : ${books.length - refused} livres valides, ${refused} refusé(s).`);
