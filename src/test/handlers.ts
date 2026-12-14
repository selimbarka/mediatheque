import { http, HttpResponse } from "msw";
import type { User } from "@/features/auth";
import type { Book } from "@/features/books";
import { addDays, toIsoDate } from "@/shared/lib/format";

export const lea: User = {
  id: "u2",
  email: "lea@mediatheque.fr",
  name: "Léa Martin",
  role: "member",
};

export const admin: User = {
  id: "u1",
  email: "admin@mediatheque.fr",
  name: "Camille Admin",
  role: "admin",
};

const PASSWORDS: Record<string, string> = {
  [lea.email]: "lea",
  [admin.email]: "admin",
};

const USERS = [lea, admin];

function initialBooks(): Book[] {
  const today = new Date();
  return [
    {
      id: "1",
      isbn: "9782625276015",
      title: "Dune",
      author: "Frank Herbert",
      genre: "sf",
      year: 1965,
      borrowedBy: null,
      dueDate: null,
    },
    {
      id: "2",
      isbn: "9782895559795",
      title: "Fondation",
      author: "Isaac Asimov",
      genre: "sf",
      year: 1951,
      borrowedBy: null,
      dueDate: null,
    },
    {
      id: "3",
      isbn: "9782962459577",
      title: "Le Petit Prince",
      author: "Antoine de Saint-Exupéry",
      genre: "jeunesse",
      year: 1943,
      borrowedBy: "u2",
      dueDate: toIsoDate(addDays(today, 5)),
    },
    {
      id: "4",
      isbn: "9782131860913",
      title: "Les Misérables",
      author: "Victor Hugo",
      genre: "roman",
      year: 1862,
      borrowedBy: "u2",
      dueDate: toIsoDate(addDays(today, -3)),
    },
  ];
}

let books = initialBooks();

export function resetBooks() {
  books = initialBooks();
}

function compareBy(sort: string) {
  const descending = sort.startsWith("-");
  const field = (descending ? sort.slice(1) : sort) as keyof Book;
  return (a: Book, b: Book) => {
    const left = a[field] ?? "";
    const right = b[field] ?? "";
    const order = left < right ? -1 : left > right ? 1 : 0;
    return descending ? -order : order;
  };
}

export const handlers = [
  http.get("*/api/books", ({ request }) => {
    const params = new URL(request.url).searchParams;
    const title = params.get("title:contains");
    const genre = params.get("genre");
    const borrowedBy = params.get("borrowedBy");
    const sort = params.get("_sort");

    let result = books.filter(
      (book) =>
        (!title || book.title.toLowerCase().includes(title.toLowerCase())) &&
        (!genre || book.genre === genre) &&
        (!borrowedBy || book.borrowedBy === borrowedBy),
    );
    if (sort) result = result.toSorted(compareBy(sort));

    const pageParam = params.get("_page");
    if (pageParam === null) return HttpResponse.json(result);

    const perPage = Number(params.get("_per_page") ?? 10);
    const pages = Math.max(1, Math.ceil(result.length / perPage));
    const page = Math.min(Math.max(1, Number(pageParam)), pages);
    return HttpResponse.json({
      first: 1,
      prev: page > 1 ? page - 1 : null,
      next: page < pages ? page + 1 : null,
      last: pages,
      pages,
      items: result.length,
      data: result.slice((page - 1) * perPage, page * perPage),
    });
  }),

  http.get("*/api/books/:id", ({ params }) => {
    const book = books.find((candidate) => candidate.id === params.id);
    return book
      ? HttpResponse.json(book)
      : HttpResponse.json({ error: "not_found" }, { status: 404 });
  }),

  http.post("*/api/books", async ({ request }) => {
    const body = (await request.json()) as Omit<Book, "id" | "borrowedBy" | "dueDate">;
    if (books.some((book) => book.isbn === body.isbn)) {
      return HttpResponse.json({ error: "isbn_taken" }, { status: 409 });
    }
    const book: Book = { ...body, id: String(books.length + 100), borrowedBy: null, dueDate: null };
    books = [...books, book];
    return HttpResponse.json(book, { status: 201 });
  }),

  http.patch("*/api/books/:id", async ({ params, request }) => {
    const changes = (await request.json()) as Partial<Book>;
    const book = books.find((candidate) => candidate.id === params.id);
    if (!book) return HttpResponse.json({ error: "not_found" }, { status: 404 });
    if (changes.borrowedBy) {
      if (book.borrowedBy) {
        return HttpResponse.json({ error: "already_borrowed" }, { status: 409 });
      }
      const loans = books.filter((candidate) => candidate.borrowedBy === changes.borrowedBy);
      if (loans.length >= 3) {
        return HttpResponse.json({ error: "loan_limit" }, { status: 409 });
      }
    }
    const updated = { ...book, ...changes, id: book.id };
    books = books.map((candidate) => (candidate.id === book.id ? updated : candidate));
    return HttpResponse.json(updated);
  }),

  http.post("*/api/login", async ({ request }) => {
    const { email, password } = (await request.json()) as { email: string; password: string };
    const user = USERS.find((candidate) => candidate.email === email);
    return user && PASSWORDS[email] === password
      ? HttpResponse.json(user)
      : HttpResponse.json({ error: "invalid_credentials" }, { status: 401 });
  }),
];
