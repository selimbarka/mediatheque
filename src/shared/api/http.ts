import { z } from "zod";

export class HttpError extends Error {
  readonly status: number;
  readonly code: string | undefined;

  constructor(status: number, code: string | undefined) {
    super(code ? `Erreur ${status} : ${code}` : `Erreur ${status}`);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
  }
}

const ErrorBodySchema = z.object({ error: z.string() });

function parseBody(text: string): unknown {
  if (text === "") return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function http<T>(path: string, schema: z.ZodType<T>, init?: RequestInit): Promise<T> {
  const url = new URL(`${import.meta.env.VITE_API_URL}${path}`, window.location.origin);
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const body = parseBody(await response.text());

  if (!response.ok) {
    const error = ErrorBodySchema.safeParse(body);
    throw new HttpError(response.status, error.success ? error.data.error : undefined);
  }

  const result = schema.safeParse(body);
  if (!result.success) {
    console.error(z.prettifyError(result.error));
    throw new Error("Réponse inattendue du serveur");
  }
  return result.data;
}
