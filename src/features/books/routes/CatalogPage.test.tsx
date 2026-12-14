import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { expect, test } from "vitest";
import { renderApp } from "@/test/render-app";
import { server } from "@/test/server";

test("affiche le catalogue", async () => {
  renderApp("/catalogue");
  expect(await screen.findByRole("heading", { name: "Dune" })).toBeInTheDocument();
  expect(screen.getByText("4 livres")).toBeInTheDocument();
  expect(screen.getAllByRole("article")).toHaveLength(4);
});

test("redirige / vers /catalogue", async () => {
  const { router } = renderApp("/");
  expect(await screen.findByRole("heading", { name: "Catalogue" })).toBeInTheDocument();
  expect(router.state.location.pathname).toBe("/catalogue");
});

test("filtre par genre et écrit le filtre dans l'URL", async () => {
  const { user, router } = renderApp("/catalogue");
  await screen.findByRole("heading", { name: "Dune" });

  await user.selectOptions(screen.getByLabelText("Genre"), "sf");

  expect(await screen.findByText("2 livres")).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Le Petit Prince" })).not.toBeInTheDocument();
  expect(router.state.location.search).toBe("?genre=sf");
});

test("relit le filtre depuis l'URL", async () => {
  renderApp("/catalogue?genre=jeunesse&sort=-year");
  expect(await screen.findByRole("heading", { name: "Le Petit Prince" })).toBeInTheDocument();
  expect(screen.getByText("1 livre")).toBeInTheDocument();
  expect(screen.getByLabelText("Genre")).toHaveValue("jeunesse");
  expect(screen.getByLabelText("Tri")).toHaveValue("-year");
  expect(screen.queryByRole("heading", { name: "Dune" })).not.toBeInTheDocument();
});

test("recherche par titre sans tenir compte de la casse", async () => {
  const { user, router } = renderApp("/catalogue");
  await screen.findByRole("heading", { name: "Dune" });

  await user.type(screen.getByLabelText("Titre"), "FOND");

  expect(await screen.findByText("1 livre")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Fondation" })).toBeInTheDocument();
  expect(router.state.location.search).toBe("?q=FOND");
});

test("affiche une erreur si le serveur répond 500, puis réessaie", async () => {
  server.use(
    http.get("*/api/books", () => HttpResponse.json({ error: "server_error" }, { status: 500 }), {
      once: true,
    }),
  );
  const { user } = renderApp("/catalogue");

  expect(await screen.findByRole("alert")).toHaveTextContent("Le serveur a rencontré une erreur.");
  await user.click(screen.getByRole("button", { name: "Réessayer" }));

  expect(await screen.findByRole("heading", { name: "Dune" })).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("affiche « Page introuvable » pour une fiche inexistante", async () => {
  renderApp("/catalogue/999");
  expect(await screen.findByRole("heading", { name: "Page introuvable" })).toBeInTheDocument();
  expect(screen.getByText("Ce livre n'existe pas.")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Médiathèque" })).toBeInTheDocument();
});

test("affiche « Page introuvable » pour une adresse inconnue", async () => {
  renderApp("/nimportequoi");
  expect(await screen.findByRole("heading", { name: "Page introuvable" })).toBeInTheDocument();
  expect(screen.getByText("Cette adresse ne mène nulle part.")).toBeInTheDocument();
});

test("ouvre la fiche d'un livre", async () => {
  const { user, router } = renderApp("/catalogue?genre=sf");
  await screen.findByRole("heading", { name: "Fondation" });

  const links = screen.getAllByRole("link", { name: "Voir la fiche" });
  await user.click(links[links.length - 1]);

  expect(await screen.findByRole("heading", { level: 1, name: "Fondation" })).toBeInTheDocument();
  expect(router.state.location.pathname).toBe("/catalogue/2");
  expect(screen.getByRole("link", { name: "Se connecter pour emprunter" })).toHaveAttribute(
    "href",
    "/login?redirect=%2Fcatalogue%2F2",
  );
});
