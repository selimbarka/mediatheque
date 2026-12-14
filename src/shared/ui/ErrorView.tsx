import { HttpError } from "@/shared/api/http";
import { Button } from "@/shared/ui/button";

type ErrorViewProps = {
  error: unknown;
  onRetry?: () => void;
};

function errorMessage(error: unknown): string {
  if (error instanceof HttpError) {
    return error.status >= 500
      ? "Le serveur a rencontré une erreur."
      : `La requête a échoué (${error.status}).`;
  }
  if (error instanceof Error) return error.message;
  return "Une erreur inattendue est survenue.";
}

export function ErrorView({ error, onRetry }: ErrorViewProps) {
  return (
    <div role="alert" className="grid justify-items-start gap-3 rounded-xl border border-destructive/40 p-4">
      <p className="text-destructive">{errorMessage(error)}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Réessayer
        </Button>
      )}
    </div>
  );
}
