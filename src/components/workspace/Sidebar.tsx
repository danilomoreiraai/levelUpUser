import {
  CalendarDots,
  CaretDown,
  Compass,
  DotsThree,
  FadersHorizontal,
  Lightning,
  Link as LinkMark,
  MagnifyingGlass,
  NotePencil,
  SidebarSimple,
  Star,
  Trash,
  Users,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ProfilePhoto } from "@/components/avatar/ProfilePhoto";
import { type Actions, fold, type Thread } from "@/lib/threads";
import { routes } from "@/routes/routes";

type Props = Actions & {
  threads: Thread[];
  current?: Thread;
  onChange: (threads: Thread[]) => void;
  openThread: (thread?: Thread) => void;
  close: () => void;
  drawer: boolean;
  persist: () => void;
  remember: boolean;
};
export function Sidebar({
  data,
  locale,
  threads,
  current,
  onChange,
  openThread,
  close,
  drawer,
  persist,
  remember,
  preview,
}: Props) {
  const pt = locale === "pt";
  const { pathname } = useLocation();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [settings, setSettings] = useState(false);
  const [clearing, setClearing] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (drawer) closeRef.current?.focus();
  }, [drawer]);
  const threadMatches = threads.filter(
    (t) =>
      (filter === "all" ||
        (filter === "favorites" ? t.favorite : t.turns.some((m) => m.intent === filter))) &&
      t.turns.some((turn) => fold(turn.question + " " + turn.text).includes(fold(query))),
  );
  const today = new Date().setHours(0, 0, 0, 0);
  const menu = [
    [routes.skills, "Skills", Lightning],
    [routes.projects, "Apps", Users],
    [routes.services, pt ? "Serviços" : "Services", CalendarDots],
    [routes.contact, pt ? "Contatos e redes" : "Contacts & socials", LinkMark],
    [routes.about, pt ? "Sobre" : "About", DotsThree],
  ] as const;
  const tags = [...new Set(threads.flatMap((t) => t.turns.map((m) => m.intent)))];
  function remove(id: string) {
    onChange(threads.filter((t) => t.id !== id));
    if (current?.id === id) openThread();
  }
  return (
    <aside className="sidebar">
      <div className="window-row">
        <span className="brand-lockup">
          <Compass size={22} weight="duotone" />
          <span>
            {data.brand}
            <small>WORKSPACE</small>
          </span>
        </span>
        <button
          ref={closeRef}
          type="button"
          className="glass"
          title={pt ? "Recolher menu" : "Collapse sidebar"}
          onClick={close}
        >
          <SidebarSimple size={22} />
        </button>
      </div>
      <div className="sidebar-scroll">
        <div className="side-search">
          <MagnifyingGlass size={14} weight="bold" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={pt ? "Buscar conversas" : "Search conversations"}
            placeholder={pt ? "Buscar conversas" : "Search conversations"}
          />
          <button
            type="button"
            aria-expanded={settings}
            title={pt ? "Opções do histórico" : "History settings"}
            onClick={() => setSettings(!settings)}
          >
            <FadersHorizontal size={14} />
          </button>
        </div>
        {settings && (
          <div className="history-config">
            {!preview && (
              <label>
                <input type="checkbox" checked={remember} onChange={persist} />
                {pt ? "Lembrar neste dispositivo" : "Remember on this device"}
              </label>
            )}
            <p>
              {preview
                ? pt
                  ? "Prévia privada"
                  : "Private preview"
                : remember
                  ? pt
                    ? "As conversas ficam neste dispositivo."
                    : "Chats are stored on this device."
                  : pt
                    ? "O histórico é apagado ao recarregar ou fechar esta aba."
                    : "History clears when you reload or close this tab."}
            </p>
            {!!threads.length && (
              <button
                type="button"
                onClick={() => {
                  if (clearing) {
                    onChange([]);
                    openThread();
                  }
                  setClearing(!clearing);
                }}
              >
                {clearing
                  ? pt
                    ? "Confirmar exclusão"
                    : "Confirm deletion"
                  : pt
                    ? "Apagar todas"
                    : "Clear all chats"}
              </button>
            )}
            {clearing && (
              <button type="button" onClick={() => setClearing(false)}>
                {pt ? "Cancelar" : "Cancel"}
              </button>
            )}
          </div>
        )}
        <nav aria-label={pt ? "Navegação principal" : "Primary navigation"} className="side-links">
          <button
            type="button"
            className={pathname === routes.home ? "active" : ""}
            onClick={() => openThread()}
          >
            <NotePencil />
            {pt ? "Nova conversa" : "New Chat"}
          </button>
          {menu.map(([path, label, Icon]) => (
            <NavLink key={path} to={path}>
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="threads">
          <div className="thread-heading">
            <h2>{pt ? "Conversas" : "Threads"}</h2>
            <button
              title={pt ? "Preferências" : "Preferences"}
              type="button"
              aria-expanded={settings}
              onClick={() => setSettings(!settings)}
            >
              <FadersHorizontal size={14} />
            </button>
          </div>
          <div className="thread-filters">
            <button
              type="button"
              className="glass"
              aria-pressed={filter === "all"}
              onClick={() => setFilter("all")}
            >
              {pt ? "Todas" : "All"}
            </button>
            <button
              type="button"
              className="glass"
              aria-pressed={filter === "favorites"}
              onClick={() => setFilter("favorites")}
            >
              {pt ? "Favoritas" : "Favorites"}
            </button>
            <label className="glass">
              {" "}
              {filter === "all" || filter === "favorites" ? "Tags" : filter}
              <CaretDown size={12} weight="bold" />
              <select
                aria-label="Tags"
                value={tags.includes(filter) ? filter : "all"}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">{pt ? "Todos os assuntos" : "All topics"}</option>
                {tags.map((tag) => (
                  <option key={tag}>{tag}</option>
                ))}
              </select>
            </label>
          </div>
          {!threadMatches.length && (
            <p className="muted">
              {query || filter !== "all"
                ? pt
                  ? "Nenhuma conversa encontrada."
                  : "No matching conversations."
                : pt
                  ? "Suas conversas aparecem aqui."
                  : "Your conversations will appear here."}
            </p>
          )}
          {[true, false].map((isToday) => {
            const group = threadMatches.filter((t) => t.updated >= today === isToday);
            return group.length ? (
              <details key={String(isToday)} open>
                <summary>
                  {isToday ? (pt ? "Hoje" : "Today") : pt ? "Anteriores" : "Earlier"}{" "}
                  <CaretDown size={12} />
                </summary>
                {group.map((t) => (
                  <div
                    key={t.id}
                    className={"thread-link" + (current?.id === t.id ? " selected" : "")}
                  >
                    <button type="button" onClick={() => openThread(t)}>
                      {t.turns[0].question}
                    </button>
                    <button
                      type="button"
                      aria-pressed={t.favorite}
                      title={pt ? "Favoritar" : "Favorite"}
                      onClick={() =>
                        onChange(
                          threads.map((row) =>
                            row.id === t.id ? { ...row, favorite: !row.favorite } : row,
                          ),
                        )
                      }
                    >
                      <Star weight={t.favorite ? "fill" : "regular"} />
                    </button>
                    <button
                      type="button"
                      title={pt ? "Excluir conversa" : "Delete chat"}
                      onClick={() => remove(t.id)}
                    >
                      <Trash />
                    </button>
                  </div>
                ))}
              </details>
            ) : null;
          })}
        </div>
      </div>
      <div className="side-bottom">
        <NavLink className="owner" to={routes.about}>
          <ProfilePhoto name={data.owner} src={data.portrait} />
          <span>
            {data.owner}
            <small>{data.brand}</small>
          </span>
        </NavLink>
        <NavLink to={routes.explore}>
          <Compass weight="bold" size={16} />
          {pt ? "Explorar e aprender" : "Explore & Learn"}
        </NavLink>
      </div>
    </aside>
  );
}
