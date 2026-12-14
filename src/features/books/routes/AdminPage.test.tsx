import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { expect, test } from "vitest";
import { admin, lea } from "@/test/handlers";
import { renderApp } from "@/test/render-app";

type BookFields = {
  title: string;
  author: string;
  isbn: string;
  year: string;
  genre: string;
};

async function openForm(user: UserEvent) {
  await user.click(await screen.findByRole("button", { name: "Nouveau livre" }));
  expect(await screen.findByRole("dialog", { name: "Nouveau livre" })).toBeInTheDocument();
}

async function fillForm(user: UserEvent, fields: BookFields) {
  await user.type(screen.getByLabelText("Titre"), fields.title);
  await user.type(screen.getByLabelText("Auteur"), fields.author);
  await user.type(screen.getByLabelText("ISBN"), fields.isbn);
  await user.type(screen.getByLabelText("Année"), fields.year);
  await user.selectOptions(screen.getByLabelText("Genre"), fields.genre);
}

const fourmis: BookFields = {
  title: "Les Fourmis",
  author: "Bernard Werber",
  isbn: "9782253063339",
  year: "1991",
  genre: "roman",
};

test("un lecteur est redirigé vers le catalogue", async () => {
  const { router } = renderApp("/admin", { as: lea });
  expect(await screen.findByRole("heading", { name: "Catalogue" })).toBeInTheDocument();
  expect(router.state.location.pathname).toBe("/catalogue");
});

test("les champs invalides affichent leur message", async () => {
  const { user } = renderApp("/admin", { as: admin });
  await openForm(user);

  await user.click(screen.getByRole("button", { name: "Ajouter" }));

  expect(await screen.findByText("Titre obligatoire")).toBeInTheDocument();
  expect(screen.getByText("Auteur obligatoire")).toBeInTheDocument();
  expect(screen.getByText("L'ISBN compte 13 chiffres")).toBeInTheDocument();
  expect(screen.getByText("Année obligatoire")).toBeInTheDocument();
  expect(screen.getByLabelText("Titre")).toHaveAttribute("aria-invalid", "true");
  expect(screen.getByLabelText("Titre")).toHaveAccessibleDescription("Titre obligatoire");
});

test("un ISBN déjà présent est signalé sur son champ", async () => {
  const { user } = renderApp("/admin", { as: admin });
  await openForm(user);

  await fillForm(user, { ...fourmis, isbn: "9782625276015" });
  await user.click(screen.getByRole("button", { name: "Ajouter" }));

  expect(await screen.findByText("Cet ISBN est déjà au catalogue")).toBeInTheDocument();
  expect(screen.getByLabelText("ISBN")).toHaveAttribute("aria-invalid", "true");
});

test("une création réussie ferme la modale et ouvre la fiche", async () => {
  const { user, router } = renderApp("/admin", { as: admin });
  await openForm(user);

  await fillForm(user, fourmis);
  await user.click(screen.getByRole("button", { name: "Ajouter" }));

  expect(await screen.findByRole("heading", { level: 1, name: "Les Fourmis" })).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(router.state.location.pathname).toMatch(/^\/catalogue\/[^/]+$/);
  expect(screen.getByText("Bernard Werber, 1991")).toBeInTheDocument();
});
