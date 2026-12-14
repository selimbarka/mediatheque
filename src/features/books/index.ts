export { useReturnBook } from "./api/mutations";
export { bookQueries } from "./api/queries";
export type { Book } from "./api/schemas";
export { GenreBadge } from "./components/GenreBadge";
export { bookLoader } from "./routes/book-loader";
export { BookPage } from "./routes/BookPage";
export { CatalogPage } from "./routes/CatalogPage";

export const loadAdminPage = () => import("./routes/AdminPage");
