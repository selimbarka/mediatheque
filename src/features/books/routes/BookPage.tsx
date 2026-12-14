import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useLocation, useParams } from "react-router";
import { useAuthStore } from "@/features/auth";
import { HttpError } from "@/shared/api/http";
import { formatDueIn } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { useBorrowBook } from "../api/mutations";
import { bookQueries } from "../api/queries";
import type { Book } from "../api/schemas";
import { Availability } from "../components/Availability";
import { GenreBadge } from "../components/GenreBadge";

const BORROW_ERRORS: Record<string, string> = {
  already_borrowed: "Quelqu'un vient d'emprunter ce livre.",
  loan_limit: "Vous avez déjà 3 emprunts : rendez un livre d'abord.",
};

function borrowErrorMessage(error: Error): string {
  if (error instanceof HttpError && error.status === 409 && error.code) {
    return BORROW_ERRORS[error.code] ?? "L'emprunt a été refusé.";
  }
  return "L'emprunt a échoué, réessayez.";
}

function BorrowSection({ book }: { book: Book }) {
  const user = useAuthStore((state) => state.user);
  const borrow = useBorrowBook();
  const location = useLocation();

  if (user && book.borrowedBy === user.id) {
    return (
      <p className="font-medium">
        Vous avez emprunté ce livre : à rendre {book.dueDate ? formatDueIn(book.dueDate) : "bientôt"}.
      </p>
    );
  }

  if (book.borrowedBy) return null;

  if (!user) {
    const redirect = encodeURIComponent(location.pathname);
    return (
      <Link to={`/login?redirect=${redirect}`} className="underline underline-offset-4">
        Se connecter pour emprunter
      </Link>
    );
  }

  return (
    <div className="grid justify-items-start gap-2">
      <Button
        disabled={borrow.isPending}
        onClick={() => borrow.mutate({ bookId: book.id, userId: user.id })}
      >
        {borrow.isPending ? "Emprunt…" : "Emprunter"}
      </Button>
      {borrow.error && (
        <p role="alert" className="text-sm text-destructive">
          {borrowErrorMessage(borrow.error)}
        </p>
      )}
    </div>
  );
}

export function BookPage() {
  const { bookId = "" } = useParams();
  const { data: book } = useSuspenseQuery(bookQueries.detail(bookId));

  return (
    <article className="grid justify-items-start gap-4">
      <Link to="/catalogue" className="text-sm underline underline-offset-4">
        ← Retour au catalogue
      </Link>
      <h1 className="text-3xl font-bold">{book.title}</h1>
      <GenreBadge genre={book.genre} />
      <p>
        {book.author}, {book.year}
      </p>
      <Availability book={book} />
      <BorrowSection book={book} />
    </article>
  );
}
