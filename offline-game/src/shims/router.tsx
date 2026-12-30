/**
 * Sitenin sayfaları `@tanstack/react-router` kullanır. İnternetsiz oyunda yalnızca üç adres
 * olduğu için yerine bu küçük, `#/adres` biçimli karşılığı konur (vite.config.ts'teki alias).
 */
import {
  useCallback,
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type ComponentType,
} from "react";

const PATHS = ["/", "/solo", "/maraton"];

type Location = { pathname: string; search: Record<string, unknown> };

let cached: { hash: string; location: Location } | null = null;

function currentLocation(): Location {
  const hash = window.location.hash;
  if (cached?.hash === hash) return cached.location;
  const [path, query = ""] = hash.replace(/^#/, "").split("?");
  const location = {
    pathname: PATHS.includes(path) ? path : "/",
    search: Object.fromEntries(new URLSearchParams(query)),
  };
  cached = { hash, location };
  return location;
}

function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

function hrefFor(to: string, search: Record<string, unknown> = {}): string {
  const query = new URLSearchParams(
    Object.entries(search).map(([key, value]) => [key, String(value)]),
  ).toString();
  return `#${to}${query ? `?${query}` : ""}`;
}

export function useLocation(): Location {
  return useSyncExternalStore(subscribe, currentLocation);
}

export function useRouterState<T>({ select }: { select: (s: { location: Location }) => T }): T {
  return select({ location: useLocation() });
}

export function useNavigate() {
  return useCallback(
    async ({
      to,
      search,
      replace,
    }: {
      to: string;
      search?: Record<string, unknown>;
      replace?: boolean;
    }) => {
      const href = hrefFor(to, search);
      if (replace) window.location.replace(href);
      else window.location.hash = href;
      // Çağıran, yeni sayfa çizildikten sonra sürsün (hashchange eşzamansızdır).
      await new Promise((resolve) => setTimeout(resolve, 50));
    },
    [],
  );
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { to: string };

/** İnternetsiz sürümde olmayan sayfaların bağlantısı düz yazıya döner. */
export function Link({ to, children, className, ...rest }: LinkProps) {
  if (!PATHS.includes(to)) return <span>{children}</span>;
  return (
    <a href={hrefFor(to)} className={className} {...rest}>
      {children}
    </a>
  );
}

type RouteOptions<Search> = {
  component: ComponentType;
  validateSearch?: (search: Record<string, unknown>) => Search;
  head?: () => unknown;
};

export function createFileRoute(_path: string) {
  return <Search = Record<string, never>>(options: RouteOptions<Search>) => ({
    component: options.component,
    useSearch(): Search {
      const { search } = useLocation();
      return options.validateSearch ? options.validateSearch(search) : ({} as Search);
    },
  });
}
