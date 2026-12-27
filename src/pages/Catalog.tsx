import { ArrowUpRight, List, Plus, Sort, ViewGrid, Xmark } from "iconoir-react";
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Tile } from "@/components/workspace/Marks";
import { type Entry, isPortfolioUrl } from "@/data/portfolio";
import { servicePath } from "@/data/services";
import { type Actions, fold } from "@/lib/threads";
import { trackProjectMetric } from "@/lib/tracking";
import { NotFoundPage } from "./NotFoundPage";
import { ServiceDetails, ServicesPage } from "./ServicesPage";

type Category = "projects" | "contacts" | "services" | "skills";
type Props = Actions & { kind: Category; search: string; group: string; title: string };
function metric(item: Entry, action: "project_link_click" | "project_card_hover") {
  trackProjectMetric({
    action,
    projectTitle: item.title.en,
    status: item.status ?? "",
    phase: item.status === "live" ? "delivered" : "inProgress",
  });
}
function Details({
  item,
  close,
  kind,
  data,
  locale,
  send,
  preview,
}: Props & { item: Entry; close: () => void }) {
  const pt = locale === "pt";
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const modal = dialog.current;
    modal?.showModal();
    return () => modal?.close();
  }, []);
  const related =
    kind === "skills" ? data.projects.filter((p) => p.tags.some((t) => item.tags.includes(t))) : [];
  return (
    <dialog ref={dialog} onCancel={close} className="entry-details" aria-label={item.title[locale]}>
      <button
        type="button"
        className="close-detail"
        aria-label={pt ? "Fechar" : "Close"}
        onClick={close}
      >
        <Xmark width={20} height={20} />
      </button>
      <Tile item={item} />
      <h2>{item.title[locale]}</h2>
      <p>{item.description[locale]}</p>
      <div className="tag-row">
        {item.tags.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      {!!related.length && (
        <>
          <h3>{pt ? "Projetos relacionados" : "Related projects"}</h3>
          {related.map((p) => (
            <button type="button" key={p.id} onClick={() => send(p.title[locale])}>
              {p.title[locale]}
              <ArrowUpRight />
            </button>
          ))}
        </>
      )}
      <div className="detail-actions">
        {item.url && isPortfolioUrl(item.url, true) && (
          <a
            className="primary"
            href={item.url}
            target="_blank"
            rel="noreferrer"
            onClick={() => {
              if (!preview && kind === "projects") metric(item, "project_link_click");
            }}
          >
            {pt ? "Visitar" : "Visit"} <ArrowUpRight />
          </a>
        )}
        <button
          type="button"
          className="glass"
          onClick={() =>
            send(
              kind === "skills"
                ? (pt ? "Quais projetos usam " : "Which projects use ") + item.title[locale] + "?"
                : item.title[locale],
            )
          }
        >
          {pt ? "Abrir na conversa" : "Open in chat"}
        </button>
      </div>
    </dialog>
  );
}

export function Catalog(props: Props) {
  const { kind, data, locale, send, search, group, title, preview } = props;
  const { id } = useParams();
  const pt = locale === "pt";
  const [sort, setSort] = useState(false);
  const [list, setList] = useState(false);
  const [selected, select] = useState<Entry>();
  if (id) {
    const item = data.services.find(
      (s) => servicePath(s.id) === "/services/" + encodeURIComponent(id),
    );
    return item ? (
      <ServiceDetails item={item} locale={locale} send={send} />
    ) : (
      <div className="document-page">
        <NotFoundPage />
      </div>
    );
  }
  const projects = kind === "projects";
  const contacts = kind === "contacts";
  const rows = data[kind].filter(
    (item) =>
      (group === "all" ||
        (contacts
          ? !/^(tel:|mailto:)/i.test(item.url ?? "")
          : item.status === group || item.tags.includes(group))) &&
      fold([item.title[locale], item.description[locale], ...item.tags].join(" ")).includes(
        fold(search),
      ),
  );
  if (sort) rows.sort((a, b) => a.title[locale].localeCompare(b.title[locale], locale));
  const subtitle = contacts
    ? pt
      ? "Onde encontrar o Danilo"
      : "Where to find Danilo"
    : kind === "skills"
      ? pt
        ? "Tecnologias utilizadas em nossos projetos"
        : "Technologies behind our projects"
      : "";
  const status = {
    live: pt ? "Entregue" : "Delivered",
    active: pt ? "Em andamento" : "In progress",
    planned: pt ? "Planejado" : "Planned",
  };
  return (
    <main className="catalog">
      <div className="catalog-title">
        <div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <button
          type="button"
          className="primary"
          onClick={() => send(kind === "skills" ? "/skills" : "/brief")}
        >
          <Plus width={16} height={16} />
          {kind === "skills"
            ? pt
              ? "Explorar skills"
              : "Explore skills"
            : pt
              ? "Novo briefing"
              : "New brief"}
        </button>
      </div>
      <div className="tools">
        <span>
          {rows.length} {rows.length === 1 ? "item" : pt ? "itens" : "items"}
        </span>
        <button type="button" className="sort" aria-pressed={sort} onClick={() => setSort(!sort)}>
          <Sort width={14} height={14} />
          {sort ? (pt ? "Nome (A–Z)" : "Name (A–Z)") : pt ? "Destaques" : "Featured"}
        </button>
        <div className="views">
          <button
            type="button"
            aria-pressed={!list}
            aria-label={pt ? "Grade" : "Grid"}
            onClick={() => setList(false)}
          >
            <ViewGrid width={14} height={14} />
          </button>
          <button
            type="button"
            aria-pressed={list}
            aria-label={pt ? "Lista" : "List"}
            onClick={() => setList(true)}
          >
            <List width={15} height={15} />
          </button>
        </div>
      </div>
      {!rows.length ? (
        <p role="status" className="no-results">
          {pt
            ? "Nenhum item encontrado. Tente outro filtro."
            : "No results. Try a different filter."}
        </p>
      ) : (
        <div className={list ? "list-mode" : ""}>
          {kind === "services" ? (
            <ServicesPage items={rows} locale={locale} />
          ) : (
            <div className="card-grid">
              {rows.map((item) => {
                const linked = data.skills.filter((s) => item.tags.includes(s.title.en));
                const count = data.projects.filter((p) =>
                  item.tags.some((t) => p.tags.includes(t)),
                ).length;
                if (projects)
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="app-card"
                      onClick={() => select(item)}
                      onMouseEnter={() => {
                        if (!preview) metric(item, "project_card_hover");
                      }}
                    >
                      <span className="card-row">
                        <Tile item={item} />
                        <span>
                          <strong title={item.title[locale]}>{item.title[locale]}</strong>
                          {item.status && (
                            <small data-state={item.status}>
                              {item.id === "treino" && item.status === "planned"
                                ? pt
                                  ? "Ideia pausada"
                                  : "Paused concept"
                                : status[item.status]}
                            </small>
                          )}
                        </span>
                      </span>
                      <span className="description">{item.description[locale]}</span>
                      <span className="stack">
                        {linked.length ? (
                          <>
                            <b>Stack</b>
                            {linked.map((s) => (
                              <Tile key={s.id} item={s} />
                            ))}
                          </>
                        ) : (
                          item.tags.slice(0, 3).join(" · ")
                        )}
                      </span>
                    </button>
                  );
                const inner = (
                  <>
                    <Tile item={item} />
                    <span>
                      <strong>{item.title[locale]}</strong>
                      <span className="description">{item.description[locale]}</span>
                      <span className="status">
                        {contacts
                          ? item.id === "linkedin"
                            ? pt
                              ? "Contato principal"
                              : "Primary contact"
                            : pt
                              ? "Ver perfil"
                              : "View profile"
                          : count +
                            " " +
                            (count === 1
                              ? pt
                                ? "projeto"
                                : "project"
                              : pt
                                ? "projetos"
                                : "projects")}
                      </span>
                    </span>
                  </>
                );
                return contacts && item.url && isPortfolioUrl(item.url, true) ? (
                  <a
                    key={item.id}
                    className="app-card compact"
                    href={item.url}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {inner}
                    <ArrowUpRight width={15} height={15} />
                  </a>
                ) : (
                  <button
                    key={item.id}
                    type="button"
                    className="app-card compact"
                    onClick={() => select(item)}
                  >
                    {inner}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
      {selected && <Details {...props} item={selected} close={() => select(undefined)} />}
    </main>
  );
}
