import { screen, within } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { expect, test } from "vitest";
import { lea } from "@/test/handlers";
import { renderApp } from "@/test/render-app";
import { server } from "@/test/server";

async function findRow(title: string) {
  const link = await screen.findByRole("link", { name: title });
  const row = link.closest("li");
  if (!row) throw new Error(`Aucune ligne pour « ${title} »`);
  return row;
}

test("affiche les emprunts et signale les retards", async () => {
  renderApp("/emprunts", { as: lea });

  expect(within(await findRow("Le Petit Prince")).getByText(/^À rendre dans 5 jours/)).toBeInTheDocument();
  expect(within(await findRow("Les Misérables")).getByText(/^En retard : il y a 3 jours/)).toBeInTheDocument();
});

test("le retour retire le livre sans attendre le serveur", async () => {
  server.use(http.patch("*/api/books/:id", () => delay("infinite")));
  const { user } = renderApp("/emprunts", { as: lea });

  const row = await findRow("Le Petit Prince");
  await user.click(within(row).getByRole("button", { name: "Rendre" }));

  expect(screen.queryByRole("link", { name: "Le Petit Prince" })).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Les Misérables" })).toBeInTheDocument();
});

test("en cas d'échec, le livre revient dans la liste", async () => {
  server.use(
    http.patch("*/api/books/:id", () =>
      HttpResponse.json({ error: "server_error" }, { status: 500 }),
    ),
  );
  const { user } = renderApp("/emprunts", { as: lea });

  const row = await findRow("Le Petit Prince");
  await user.click(within(row).getByRole("button", { name: "Rendre" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Le retour a échoué : le livre est revenu dans la liste.",
  );
  expect(screen.getByRole("link", { name: "Le Petit Prince" })).toBeInTheDocument();
});
