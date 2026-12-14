import { cn } from "cn";
import { Suspense } from "react";
import { Link, NavLink, Outlet, useNavigation } from "react-router";
import { useAuthStore, UserMenu } from "@/features/auth";
import { LoanCount } from "@/features/loans";
import { ThemeToggle } from "@/features/theme";
import { Spinner } from "@/shared/ui/Spinner";

function navLinkClassName({ isActive }: { isActive: boolean }) {
  return cn(
    "text-sm text-muted-foreground transition-colors hover:text-foreground",
    isActive && "font-semibold text-foreground underline underline-offset-4",
  );
}

export function RootLayout() {
  const navigation = useNavigation();
  const user = useAuthStore((state) => state.user);

  return (
    <div className="min-h-svh">
      {navigation.state === "loading" && (
        <div className="fixed inset-x-0 top-0 z-50 h-0.5 animate-pulse bg-primary" />
      )}
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-6 px-4 py-3">
          <Link to="/" className="text-lg font-bold">
            Médiathèque
          </Link>
          <nav className="flex items-center gap-4">
            <NavLink to="/catalogue" className={navLinkClassName}>
              Catalogue
            </NavLink>
            {user && (
              <span className="flex items-center gap-1">
                <NavLink to="/emprunts" className={navLinkClassName}>
                  Mes emprunts
                </NavLink>
                <LoanCount userId={user.id} />
              </span>
            )}
            {user?.role === "admin" && (
              <NavLink to="/admin" className={navLinkClassName}>
                Administration
              </NavLink>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <UserMenu />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
