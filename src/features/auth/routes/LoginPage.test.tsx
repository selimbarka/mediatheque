import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderApp } from "@/test/render-app";

test("une page privée renvoie vers la connexion, puis y revient", async () => {
  const { user, router } = renderApp("/emprunts");

  expect(await screen.findByRole("heading", { name: "Connexion" })).toBeInTheDocument();
  expect(router.state.location.pathname).toBe("/login");
  expect(router.state.location.search).toBe("?redirect=%2Femprunts");

  await user.type(screen.getByLabelText("E-mail"), "lea@mediatheque.fr");
  await user.type(screen.getByLabelText("Mot de passe"), "lea");
  await user.click(screen.getByRole("button", { name: "Se connecter" }));

  expect(await screen.findByRole("heading", { name: "Mes emprunts" })).toBeInTheDocument();
  expect(router.state.location.pathname).toBe("/emprunts");
  expect(screen.getByText("Léa Martin")).toBeInTheDocument();
});

test("un mauvais mot de passe affiche une erreur et conserve l'e-mail", async () => {
  const { user, router } = renderApp("/login");

  await user.type(await screen.findByLabelText("E-mail"), "lea@mediatheque.fr");
  await user.type(screen.getByLabelText("Mot de passe"), "mauvais");
  await user.click(screen.getByRole("button", { name: "Se connecter" }));

  expect(await screen.findByRole("alert")).toHaveTextContent("E-mail ou mot de passe incorrect.");
  expect(screen.getByLabelText("E-mail")).toHaveValue("lea@mediatheque.fr");
  expect(router.state.location.pathname).toBe("/login");
});

test("refuse une redirection vers un autre site", async () => {
  const { user, router } = renderApp("/login?redirect=https://example.com");

  await user.type(await screen.findByLabelText("E-mail"), "lea@mediatheque.fr");
  await user.type(screen.getByLabelText("Mot de passe"), "lea");
  await user.click(screen.getByRole("button", { name: "Se connecter" }));

  expect(await screen.findByRole("heading", { name: "Catalogue" })).toBeInTheDocument();
  expect(router.state.location.pathname).toBe("/catalogue");
});
