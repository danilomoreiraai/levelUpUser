import "@fontsource-variable/inter";
import { Globe, InfoCircle, LayoutLeft, NavArrowLeft, NavArrowRight, Refresh } from "iconoir-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Route, Routes, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { RouteLoadingState } from "@/components/feedback/RouteLoadingState";
import { CookieConsentBanner } from "@/components/privacy/CookieConsentBanner";
import { useHorizon } from "@/components/workspace/Horizon";
import { Sidebar } from "@/components/workspace/Sidebar";
import type { Locale, Portfolio } from "@/data/portfolio";
import { answer } from "@/lib/conversation";
import { usePageMetadata } from "@/lib/pageMetadata";
import { references, restoreThreads, saveThreads, type Thread } from "@/lib/threads";
import { routes } from "@/routes/routes";
import { HomePage } from "./HomePage";
import "@/styles/workspace.css";

const Catalog = lazy(() => import("./Catalog").then((m) => ({ default: m.Catalog })));
const Explore = lazy(() => import("./Explore").then((m) => ({ default: m.Explore })));
const Privacy = lazy(() => import("./PrivacyPage").then((m) => ({ default: m.PrivacyPage })));
const Terms = lazy(() => import("./TermsPage").then((m) => ({ default: m.TermsPage })));
const Missing = lazy(() => import("./NotFoundPage").then((m) => ({ default: m.NotFoundPage })));

function useNavigation() {
  const { key } = useLocation();
  const action = useNavigationType();
  const [history, setHistory] = useState({ keys: [key], index: 0 });
  if (history.keys[history.index] !== key) {
    const index = history.keys.indexOf(key);
    const keys = history.keys.slice(0, history.index + (action === "REPLACE" ? 0 : 1));
    setHistory(
      index >= 0
        ? { keys: history.keys, index }
        : action === "POP"
          ? { keys: [key], index: 0 }
          : { keys: [...keys, key], index: keys.length },
    );
  }
  return { back: history.index > 0, forward: history.index < history.keys.length - 1 };
}

const sidebarPreferenceKey = "levelupuser.sidebar";
const narrowWorkspace = "(max-width: 760px)";

function readSidebarPreference(preview: boolean) {
  try {
    return !preview && localStorage.getItem(sidebarPreferenceKey) === "collapsed";
  } catch {
    return false;
  }
}

export function Workspace({ data, preview }: { data: Portfolio; preview: boolean }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { back, forward } = useNavigation();
  const [locale, setLocale] = useState<Locale>(
    navigator.language.toLowerCase().startsWith("pt") ? "pt" : "en",
  );
  const pt = locale === "pt";
  const horizon = useHorizon();
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);
  const isLight = theme === null ? horizon.isDay : theme === "light";
  const eclipse = useRef<ViewTransition | null>(null);

  function toggleTheme(button: HTMLButtonElement) {
    if (eclipse.current) return;
    const next = isLight ? "dark" : "light";
    if (
      !document.startViewTransition ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setTheme(next);
      return;
    }

    const bounds = button.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2;
    const y = bounds.top + bounds.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    const root = document.documentElement;
    const geometry = {
      "--eclipse-x": `${x}px`,
      "--eclipse-y": `${y}px`,
      "--eclipse-diameter": `${bounds.width}px`,
      "--eclipse-radius": `${radius}px`,
    };
    for (const [property, value] of Object.entries(geometry)) {
      root.style.setProperty(property, value);
    }
    root.dataset.eclipse = next;

    const transition = document.startViewTransition(() => {
      flushSync(() => setTheme(next));
    });
    eclipse.current = transition;
    // The theme update still runs when the browser skips capturing the transition.
    const finish = () => {
      eclipse.current = null;
      delete root.dataset.eclipse;
      for (const property of Object.keys(geometry)) root.style.removeProperty(property);
    };
    void transition.ready.catch(() => {});
    void transition.updateCallbackDone.catch(() => {});
    void transition.finished.then(finish, finish);
  }

  const [collapsed, setCollapsed] = useState(() => readSidebarPreference(preview));
  const [drawer, setDrawer] = useState(false);
  const [saved, setSaved] = useState(() => restoreThreads(preview));
  const { threads, remember } = saved;
  const [warning, setWarning] = useState(false);
  const [detail, setDetail] = useState<"auto" | "brief" | "full">("auto");
  const [project, setProject] = useState("");
  const [latest, setLatest] = useState("");
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("all");
  const current = threads.find((t) => t.id === location.state?.thread);
  const category =
    location.pathname === routes.projects
      ? "projects"
      : location.pathname === routes.skills
        ? "skills"
        : location.pathname === routes.contact
          ? "contacts"
          : location.pathname === routes.services
            ? "services"
            : null;
  const title =
    category === "projects"
      ? "Apps"
      : category === "skills"
        ? "Skills"
        : category === "contacts"
          ? pt
            ? "Contatos"
            : "Contacts"
          : category === "services"
            ? pt
              ? "Serviços"
              : "Services"
            : location.pathname === routes.about
              ? pt
                ? "Sobre"
                : "About"
              : location.pathname === routes.explore
                ? pt
                  ? "Explorar"
                  : "Explore"
                : "";
  usePageMetadata({
    title: title
      ? title + " | " + data.brand
      : data.brand + " | " + (pt ? "Portfólio interativo" : "Interactive portfolio"),
    description: data.bio[locale],
  });
  useEffect(() => {
    document.documentElement.lang = pt ? "pt-BR" : "en";
  }, [pt]);
  const toggleButton = useRef<HTMLButtonElement>(null);
  const collapseButton = useRef<HTMLButtonElement>(null);
  function closeDrawer() {
    setDrawer(false);
    requestAnimationFrame(() => toggleButton.current?.focus());
  }
  function changeSidebar(next: boolean) {
    setCollapsed(next);
    if (!preview) {
      try {
        localStorage.setItem(sidebarPreferenceKey, next ? "collapsed" : "expanded");
      } catch {
        // Keep the preference for this visit when browser storage is unavailable.
      }
    }
    requestAnimationFrame(() => {
      (next ? toggleButton.current : collapseButton.current)?.focus();
    });
  }
  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && drawer) {
        setDrawer(false);
        requestAnimationFrame(() => toggleButton.current?.focus());
      }
    }
    function closeWide() {
      if (!matchMedia(narrowWorkspace).matches) setDrawer(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", closeWide);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", closeWide);
    };
  }, [drawer]);
  const route = location.pathname;
  const scroll = useRef<HTMLDivElement>(null);
  const [previous, setPrevious] = useState(route);
  if (previous !== route) {
    setPrevious(route);
    setSearch("");
    setGroup("all");
    setDrawer(false);
  }
  useEffect(() => {
    if (scroll.current && route !== routes.home) scroll.current.scrollTop = 0;
  }, [route]);
  const mainRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    mainRef.current?.toggleAttribute("inert", drawer);
  }, [drawer]);
  function openThread(thread?: Thread) {
    setDrawer(false);
    setLatest("");
    setProject("");
    navigate(routes.home, { state: thread ? { thread: thread.id } : null });
  }
  function send(text: string) {
    const question = text.trim().slice(0, 2000);
    if (!question) return;
    const thread = route === routes.home ? current : undefined;
    const { items, ...result } = answer(
      question,
      locale,
      data,
      {
        ...thread?.turns[thread.turns.length - 1]?.context,
        projectId: route === routes.home ? project : "",
      },
      detail,
    );
    const turn = { ...result, question, id: crypto.randomUUID(), results: references(items, data) };
    const next = {
      id: thread?.id ?? crypto.randomUUID(),
      updated: Date.now(),
      favorite: thread?.favorite ?? false,
      turns: [...(thread?.turns ?? []), turn],
    };
    updateThreads([next, ...threads.filter((t) => t.id !== next.id)]);
    setLatest(turn.id);
    setDrawer(false);
    if (!thread) {
      navigate(routes.home, { state: { thread: next.id } });
      if (route !== routes.home) setProject("");
    }
  }
  const actions = { data, locale, send, preview };
  function updateThreads(next: Thread[]) {
    if (!preview && remember && !saveThreads(next, true)) setWarning(true);
    setSaved({ ...saved, threads: next });
  }
  function persist() {
    if (!saveThreads(threads, !remember)) {
      setWarning(true);
      return;
    }
    setWarning(false);
    setSaved({ ...saved, remember: !remember });
  }
  const groups =
    category === "projects" || category === "services"
      ? ["all", "live", "active", "planned"].filter(
          (s) => s === "all" || data[category].some((x) => x.status === s),
        )
      : category === "contacts"
        ? ["all", "socials"]
        : category === "skills"
          ? ["all", ...new Set(data.skills.flatMap((s) => s.tags.slice(1)))]
          : [];
  const filters: Record<string, string> = {
    all: pt ? "Todos" : "All",
    live:
      category === "services" ? (pt ? "Disponíveis" : "Available") : pt ? "Entregues" : "Delivered",
    active: pt ? "Em andamento" : "In progress",
    planned: pt ? "Planejados" : "Planned",
    socials: pt ? "Redes" : "Socials",
  };
  const toolbar = category && (
    <>
      <label className="top-search glass">
        <span className="sr-only">{pt ? "Buscar" : "Search"}</span>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={(pt ? "Buscar " : "Search ") + title.toLowerCase()}
        />
      </label>
      <div className="segments glass">
        {groups.map((s) => (
          <button type="button" key={s} onClick={() => setGroup(s)} aria-pressed={group === s}>
            {filters[s] ?? s}
          </button>
        ))}
      </div>
    </>
  );
  return (
    <div
      className={"workspace" + (collapsed ? " collapsed" : "") + (drawer ? " drawer-open" : "")}
      data-theme={isLight ? "light" : "dark"}
    >
      <Sidebar
        {...actions}
        current={current}
        threads={threads}
        onChange={updateThreads}
        openThread={openThread}
        remember={remember}
        persist={persist}
        close={() => {
          if (drawer) closeDrawer();
          else changeSidebar(true);
        }}
        closeRef={collapseButton}
        drawer={drawer}
      />
      {drawer && (
        <button
          type="button"
          aria-label={pt ? "Fechar menu" : "Close menu"}
          className="scrim"
          onClick={closeDrawer}
        />
      )}
      <div className={"workspace-main" + (category ? " has-catalog" : "")} ref={mainRef}>
        <header className="workspace-bar">
          <button
            type="button"
            className="glass show-side"
            ref={toggleButton}
            aria-label={pt ? "Abrir menu" : "Open sidebar"}
            aria-controls="workspace-sidebar"
            aria-expanded={false}
            onClick={() => {
              if (matchMedia(narrowWorkspace).matches) setDrawer(true);
              else changeSidebar(false);
            }}
          >
            <LayoutLeft width={22} height={22} />
          </button>
          <div className="glass arrows">
            <button
              type="button"
              aria-label={pt ? "Voltar" : "Back"}
              disabled={!back}
              onClick={() => navigate(-1)}
            >
              <NavArrowLeft width={18} height={18} />
            </button>
            <button
              type="button"
              aria-label={pt ? "Avançar" : "Forward"}
              disabled={!forward}
              onClick={() => navigate(1)}
            >
              <NavArrowRight width={18} height={18} />
            </button>
          </div>
          {category && <div className="toolbar-center">{toolbar}</div>}
          <div className="glass top-actions">
            <button
              type="button"
              title={pt ? "Switch to English" : "Mudar para português"}
              onClick={() => setLocale(pt ? "en" : "pt")}
            >
              <Globe width={17} height={17} />
              {locale.toUpperCase()}
            </button>
            {category ? (
              <button
                type="button"
                title={pt ? "Limpar filtros" : "Reset filters"}
                onClick={() => {
                  setGroup("all");
                  setSearch("");
                }}
              >
                <Refresh width={18} height={18} />
              </button>
            ) : (
              <>
                <span
                  className="ready"
                  title={pt ? "Conversa local disponível" : "Local chat available"}
                />
                <button
                  type="button"
                  title={pt ? "Sobre a experiência" : "About the experience"}
                  onClick={() => navigate(routes.about)}
                >
                  <InfoCircle width={20} height={20} />
                </button>
              </>
            )}
          </div>
        </header>
        {warning && (
          <div role="alert">
            {pt ? "Não foi possível salvar neste dispositivo." : "Unable to save on this device."}
          </div>
        )}
        <div className="workspace-scroll" ref={scroll}>
          <Suspense fallback={<RouteLoadingState pt={pt} />}>
            <Routes>
              <Route
                path="/"
                element={
                  <HomePage
                    {...actions}
                    thread={current}
                    recent={threads[0]}
                    onResume={openThread}
                    detail={detail}
                    setDetail={setDetail}
                    project={project}
                    setProject={setProject}
                    latest={latest}
                    horizon={horizon}
                    isLight={isLight}
                    onToggleTheme={toggleTheme}
                  />
                }
              />
              {category && (
                <Route
                  path={route}
                  element={
                    <Catalog
                      key={route}
                      {...actions}
                      kind={category}
                      search={search}
                      group={group}
                      title={title}
                    />
                  }
                />
              )}
              <Route
                path="/services/:id"
                element={
                  <Catalog
                    {...actions}
                    kind="services"
                    search=""
                    group="all"
                    title={pt ? "Serviços" : "Services"}
                  />
                }
              />
              <Route path={routes.explore} element={<Explore {...actions} />} />
              <Route path={routes.about} element={<Explore {...actions} about />} />
              <Route
                path={routes.privacy}
                element={
                  <div className="document-page">
                    <Privacy />
                  </div>
                }
              />
              <Route
                path={routes.terms}
                element={
                  <div className="document-page">
                    <Terms />
                  </div>
                }
              />
              <Route
                path="*"
                element={
                  <div className="document-page">
                    <Missing />
                  </div>
                }
              />
            </Routes>
          </Suspense>
        </div>
        {!preview && <CookieConsentBanner pt={pt} />}
      </div>
    </div>
  );
}
