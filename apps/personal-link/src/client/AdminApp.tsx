import {
  AppWindow,
  ArrowUpRight,
  Compass,
  HomeSimple,
  LayoutLeft,
  Link,
  LogOut,
  NavArrowRight,
  Plus,
  Puzzle,
  Search,
} from "iconoir-react";
import {
  type FormEvent,
  lazy,
  type MouseEvent,
  Suspense,
  useCallback,
  useEffect,
  useState,
} from "react";

import type { AdminPage } from "../shared/contracts";
import {
  ApiError,
  checkSession,
  createPage,
  getErrorMessage,
  listPages,
  loadPage,
  signIn,
  signOut,
} from "./api";
import { PageEditor, SlugField } from "./PageEditor";
import { formatHandle } from "./presentation";

type AdminErrorHandler = (error: unknown) => boolean;
type EditingState = { busy: boolean; dirty: boolean };

const ClientShowcase = lazy(() =>
  import("./ClientShowcase").then((module) => ({ default: module.ClientShowcase })),
);

const PortfolioWorkspace = lazy(() =>
  import("./PortfolioWorkspace").then((module) => ({ default: module.PortfolioWorkspace })),
);

const portfolioNavigation = [
  { label: "Home", path: "/", Icon: HomeSimple },
  { label: "Projects", path: "/projects", Icon: AppWindow },
  { label: "Services", path: "/services", Icon: Puzzle },
];

function getPortfolioOrigin(): string | null {
  const configured = import.meta.env.VITE_LEVELUP_SITE_ORIGIN?.trim();
  if (!configured) return null;

  try {
    const url = new URL(configured);
    const loopback =
      url.protocol === "http:" &&
      ["localhost", "127.0.0.1"].includes(url.hostname) &&
      window.location.protocol === "http:";
    return !url.hostname.includes("*") &&
      (url.protocol === "https:" || loopback) &&
      url.href === `${url.origin}/`
      ? url.origin
      : null;
  } catch {
    return null;
  }
}

const portfolioOrigin = getPortfolioOrigin();
const isPortfolio = /^\/admin\/portfolio\/?$/u.test(window.location.pathname);
const sidebarPreference = "levelup-admin-sidebar";
const desktopSidebar = window.matchMedia("(min-width: 62rem)");

function initialSidebar() {
  if (!desktopSidebar.matches) return false;
  try {
    return window.sessionStorage.getItem(sidebarPreference) !== "closed";
  } catch {
    return true;
  }
}

function AdminLoading({ label }: { label: string }) {
  return (
    <div className="admin-loading panel" role="status">
      <p>{label}</p>
      <div className="skeleton skeleton-line" aria-hidden="true" />
      <div className="skeleton skeleton-button" aria-hidden="true" />
    </div>
  );
}

function Login({ onAuthorized }: { onAuthorized: () => void }) {
  const [password, setPassword] = useState("");
  const [problem, setProblem] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setProblem("");
    try {
      await signIn(password);
      onAuthorized();
    } catch (error) {
      setProblem(getErrorMessage(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="login-panel" aria-labelledby="login-title">
      <header className="login-heading">
        <h1 id="login-title">Painel de páginas de links</h1>
      </header>
      <form className="panel" onSubmit={submit} aria-busy={pending}>
        <label className="field">
          <span>Senha do painel</span>
          <input
            autoComplete="current-password"
            disabled={pending}
            onChange={(event) => setPassword(event.currentTarget.value)}
            required
            type="password"
            value={password}
          />
        </label>
        {problem && (
          <p className="notice notice--error" role="alert">
            {problem}
          </p>
        )}
        <button className="button button--primary" disabled={pending} type="submit">
          {pending ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </section>
  );
}

function PageList({
  onOpen,
  onAdminError,
  query,
  onQueryChange,
}: {
  onOpen: (page: AdminPage) => void;
  query: string;
  onQueryChange: (value: string) => void;
  onAdminError: AdminErrorHandler;
}) {
  const [pages, setPages] = useState<AdminPage[] | null>(null);
  const [loadProblem, setLoadProblem] = useState("");
  const [createProblem, setCreateProblem] = useState("");
  const [slug, setSlug] = useState("");
  const [creating, setCreating] = useState(false);
  const [pending, setPending] = useState(false);
  const search = query.trim().replace(/^@/u, "").toLocaleLowerCase();
  const matches = pages?.filter(({ slug, draft }) =>
    [slug, draft.handle].some((value) => value.toLocaleLowerCase().includes(search)),
  );

  useEffect(() => {
    if (pages || loadProblem) return;
    const controller = new AbortController();
    listPages(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setPages(data);
      },
      (error: unknown) => {
        if (controller.signal.aborted || onAdminError(error)) return;
        setLoadProblem(getErrorMessage(error));
      },
    );
    return () => controller.abort();
  }, [pages, loadProblem, onAdminError]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreateProblem("");
    setPending(true);
    try {
      onOpen(await createPage(slug));
    } catch (error) {
      if (!onAdminError(error)) setCreateProblem(getErrorMessage(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <div className="workspace-title owner-catalog-title">
        <h1>Minhas páginas</h1>
        <button
          aria-controls={creating ? "owner-page-create" : undefined}
          aria-expanded={creating}
          className="button button--primary"
          disabled={pending}
          onClick={() => setCreating(!creating)}
          type="button"
        >
          <Plus aria-hidden="true" width={16} height={16} />
          Nova página
        </button>
      </div>
      {creating && (
        <section className="panel owner-create" id="owner-page-create" aria-label="Nova página">
          <form className="create-form" onSubmit={submit} aria-busy={pending}>
            <SlugField disabled={pending} onChange={setSlug} value={slug} />
            {createProblem && (
              <p className="notice notice--error" role="alert">
                {createProblem}
              </p>
            )}
            <button className="button button--primary" disabled={pending} type="submit">
              {pending ? "Criando…" : "Criar página"}
            </button>
          </form>
        </section>
      )}
      <section className="owner-catalog" aria-label="Páginas salvas">
        <div className="owner-catalog-toolbar">
          <label className="owner-search">
            <Search aria-hidden="true" width={16} height={16} />
            <input
              aria-label="Buscar páginas"
              onChange={(event) => onQueryChange(event.currentTarget.value)}
              placeholder="Buscar páginas"
              type="search"
              value={query}
            />
          </label>
          {matches && (
            <small className="field-hint" role="status">
              {matches.length} {matches.length === 1 ? "página" : "páginas"}
            </small>
          )}
        </div>
        {loadProblem ? (
          <div className="panel">
            <p className="notice notice--error" role="alert">
              {loadProblem}
            </p>
            <button className="button" type="button" onClick={() => setLoadProblem("")}>
              Tentar novamente
            </button>
          </div>
        ) : !matches ? (
          <AdminLoading label="Carregando suas páginas…" />
        ) : matches.length === 0 ? (
          <p className="field-hint panel">
            {search
              ? "Nenhuma página corresponde à busca."
              : "Suas páginas aparecem aqui depois que você cria a primeira."}
          </p>
        ) : (
          <ul className="page-list owner-page-cards">
            {matches.map((page) => (
              <li key={page.id}>
                <button
                  className="page-list-item"
                  disabled={pending}
                  onClick={() => onOpen(page)}
                  type="button"
                >
                  <span className="owner-card-icon">
                    <Link aria-hidden="true" width={18} height={18} />
                  </span>
                  <span className="page-list-details">
                    <strong>
                      {page.draft.handle ? formatHandle(page.draft.handle) : page.slug}
                    </strong>
                    <small>/{page.slug}</small>
                  </span>
                  <span className={`status-pill${page.published ? " status-pill--public" : ""}`}>
                    {page.published ? "Publicada" : "Privada"}
                  </span>
                  <NavArrowRight aria-hidden="true" width={16} height={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function PageWorkspace({
  onAdminError,
  onEditingChange,
}: {
  onAdminError: AdminErrorHandler;
  onEditingChange: (state: EditingState) => void;
}) {
  const [selection, setSelection] = useState<AdminPage | null>(null);
  const [current, setCurrent] = useState<AdminPage | null>(null);
  const [problem, setProblem] = useState("");
  const [query, setQuery] = useState("");
  const selectedId = selection?.id;

  useEffect(() => {
    if (!selectedId || current || problem) return;

    const controller = new AbortController();
    loadPage(selectedId, controller.signal).then(
      (page) => {
        if (!controller.signal.aborted) setCurrent(page);
      },
      (error: unknown) => {
        if (controller.signal.aborted || onAdminError(error)) return;
        setProblem(getErrorMessage(error));
      },
    );
    return () => controller.abort();
  }, [current, problem, onAdminError, selectedId]);

  function resetEditor() {
    setProblem("");
    setCurrent(null);
  }

  if (!selection) {
    return (
      <PageList
        onOpen={setSelection}
        onAdminError={onAdminError}
        query={query}
        onQueryChange={setQuery}
      />
    );
  }

  function showList() {
    resetEditor();
    setSelection(null);
  }

  if (current) {
    return (
      <PageEditor
        key={current.id}
        initialPage={current}
        onAccessError={onAdminError}
        onBack={showList}
        onEditingChange={onEditingChange}
        onReload={resetEditor}
      />
    );
  }

  return (
    <>
      <button className="button" onClick={showList} type="button">
        ← Minhas páginas
      </button>
      {problem ? (
        <div className="panel admin-loading">
          <p className="notice notice--error" role="alert">
            {problem}
          </p>
          <button className="button" onClick={resetEditor} type="button">
            Tentar novamente
          </button>
        </div>
      ) : (
        <AdminLoading label="Carregando editor…" />
      )}
    </>
  );
}

export function AdminApp() {
  const [session, setSession] = useState<"loading" | "denied" | "active">("loading");
  const [problem, setProblem] = useState("");
  const [pending, setPending] = useState(false);
  const [editing, setEditing] = useState<EditingState>({ busy: false, dirty: false });
  const [sidebarOpen, setSidebarOpen] = useState(initialSidebar);

  function toggleSidebar() {
    const next = !sidebarOpen;
    setSidebarOpen(next);
    if (!desktopSidebar.matches) return;
    try {
      window.sessionStorage.setItem(sidebarPreference, next ? "open" : "closed");
    } catch {
      // The toggle still works when browser storage is unavailable.
    }
  }

  const onAdminError = useCallback((error: unknown) => {
    if (error instanceof ApiError && error.status === 401) {
      setSession("denied");
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    document.title = isPortfolio
      ? "Portfólio | LevelUp User"
      : "Painel de páginas de links | LevelUp User";
  }, []);

  useEffect(() => {
    if (session !== "loading" || problem) return;
    const controller = new AbortController();
    checkSession(controller.signal).then(
      () => {
        if (!controller.signal.aborted) setSession("active");
      },
      (error: unknown) => {
        if (controller.signal.aborted || onAdminError(error)) return;
        setProblem(getErrorMessage(error));
      },
    );
    return () => controller.abort();
  }, [session, problem, onAdminError]);

  async function exit() {
    setProblem("");
    setPending(true);
    try {
      await signOut();
      setSession("denied");
    } catch (error) {
      if (!onAdminError(error)) setProblem(getErrorMessage(error));
    } finally {
      setPending(false);
    }
  }

  function canLeaveEditor(): boolean {
    return !editing.busy && (!editing.dirty || window.confirm("Sair sem salvar as alterações?"));
  }

  function guardNavigation(event: MouseEvent<HTMLAnchorElement>) {
    if (editing.busy) event.preventDefault();
  }

  const area = isPortfolio ? "Portfólio" : "Páginas de links";

  return (
    <div className="admin-shell owner-admin" data-session={session} data-sidebar={sidebarOpen}>
      <header className="owner-bar">
        <button
          aria-controls="owner-sidebar"
          aria-expanded={sidebarOpen}
          aria-label={sidebarOpen ? "Recolher menu" : "Abrir menu"}
          className="button owner-bar-toggle"
          onClick={toggleSidebar}
          type="button"
        >
          <LayoutLeft aria-hidden="true" width={19} height={19} />
        </button>
        <span className="owner-bar-location">
          Painel <NavArrowRight aria-hidden="true" width={14} height={14} /> {area}
        </span>
        {session === "active" && (
          <button
            className="button owner-sign-out"
            disabled={pending || editing.busy}
            onClick={() => {
              if (canLeaveEditor()) void exit();
            }}
            type="button"
          >
            <LogOut aria-hidden="true" width={16} height={16} />
            {pending ? "Saindo…" : "Sair"}
          </button>
        )}
      </header>
      <aside className="owner-sidebar" hidden={!sidebarOpen} id="owner-sidebar">
        <div className="owner-brand">
          <Compass aria-hidden="true" width={23} height={23} />
          <span>
            LevelUp <strong>User</strong>
            <small>Painel</small>
          </span>
        </div>
        {session === "active" && (
          <nav className="owner-rail-nav" aria-label="Áreas do painel">
            <a
              aria-current={isPortfolio ? undefined : "page"}
              href="/admin"
              onClick={guardNavigation}
            >
              <Link aria-hidden="true" width={19} height={19} />
              Páginas de links
            </a>
            <a
              aria-current={isPortfolio ? "page" : undefined}
              href="/admin/portfolio"
              onClick={guardNavigation}
            >
              <AppWindow aria-hidden="true" width={19} height={19} />
              Editar portfólio
            </a>
          </nav>
        )}
        {portfolioOrigin && (
          <nav className="owner-rail-nav owner-public-nav" aria-label="Navegação do LevelUp User">
            <p>Site público</p>
            {portfolioNavigation.map(({ label, path, Icon }) => (
              <a href={`${portfolioOrigin}${path}`} key={path} onClick={guardNavigation}>
                <Icon aria-hidden="true" width={18} height={18} />
                {label}
                <ArrowUpRight
                  aria-hidden="true"
                  className="owner-external-mark"
                  width={14}
                  height={14}
                />
              </a>
            ))}
          </nav>
        )}
      </aside>
      <main className="owner-content admin-main">
        {problem && (
          <div className="panel">
            <p className="notice notice--error" role="alert">
              {problem}
            </p>
            {session === "loading" && (
              <button className="button" onClick={() => setProblem("")} type="button">
                Tentar novamente
              </button>
            )}
          </div>
        )}
        {session === "loading" && !problem && <AdminLoading label="Abrindo o painel…" />}
        {session === "denied" && (
          <>
            <Login onAuthorized={() => setSession("active")} />
            <Suspense fallback={<AdminLoading label="Carregando vitrine…" />}>
              <ClientShowcase />
            </Suspense>
          </>
        )}
        {session === "active" &&
          (isPortfolio ? (
            <Suspense fallback={<AdminLoading label="Carregando portfólio…" />}>
              <PortfolioWorkspace
                siteOrigin={portfolioOrigin}
                onAdminError={onAdminError}
                onEditingChange={setEditing}
              />
            </Suspense>
          ) : (
            <PageWorkspace onAdminError={onAdminError} onEditingChange={setEditing} />
          ))}
      </main>
    </div>
  );
}
