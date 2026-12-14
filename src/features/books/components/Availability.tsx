import { formatDate } from "@/shared/lib/format";
import type { Book } from "../api/schemas";

type AvailabilityProps = {
  book: Pick<Book, "borrowedBy" | "dueDate">;
};

export function Availability({ book }: AvailabilityProps) {
  if (!book.borrowedBy) {
    return <p className="text-sm text-emerald-700 dark:text-emerald-400">Disponible</p>;
  }
  return (
    <p className="text-sm text-muted-foreground">
      {book.dueDate ? `Emprunté, retour prévu le ${formatDate(book.dueDate)}` : "Emprunté"}
    </p>
  );
}
