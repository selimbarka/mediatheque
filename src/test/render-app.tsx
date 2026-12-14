import { QueryClient } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter } from "react-router";
import { App } from "@/app/App";
import { createRoutes } from "@/app/router";
import { useAuthStore, type User } from "@/features/auth";

type RenderAppOptions = {
  as?: User;
};

export function renderApp(url: string, { as }: RenderAppOptions = {}) {
  if (as) useAuthStore.setState({ user: as });
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = createMemoryRouter(createRoutes(queryClient), { initialEntries: [url] });
  render(<App queryClient={queryClient} router={router} />);
  return { router, queryClient, user: userEvent.setup() };
}
