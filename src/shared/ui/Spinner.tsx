type SpinnerProps = {
  label?: string;
};

export function Spinner({ label = "Chargement…" }: SpinnerProps) {
  return (
    <p role="status" className="flex items-center gap-2 text-muted-foreground">
      <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
      {label}
    </p>
  );
}
