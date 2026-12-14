import { useQuery } from "@tanstack/react-query";
import { bookQueries } from "@/features/books";

type LoanCountProps = {
  userId: string;
};

export function LoanCount({ userId }: LoanCountProps) {
  const { data } = useQuery(bookQueries.borrowedBy(userId));
  if (!data) return null;
  return (
    <span
      className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium"
      aria-label={`${data.length} emprunt${data.length > 1 ? "s" : ""}`}
    >
      {data.length}
    </span>
  );
}
