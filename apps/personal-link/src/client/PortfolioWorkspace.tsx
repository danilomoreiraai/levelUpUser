import { useEffect, useState } from "react";
import type { Entry, Portfolio, PortfolioEditor, Rule } from "../shared/portfolio";
import { ApiError, getErrorMessage, loadPortfolio, publishPortfolio, savePortfolio } from "./api";
import { RowActions } from "./PageEditor";
import { EntryFields, IdentityFields, RuleFields } from "./PortfolioFields";
import { PortfolioPreview } from "./PortfolioPreview";
import {
  type Collection,
  collections,
  draftIssue,
  newEntry,
  newRule,
  normalizePortfolio,
  ruleLabels,
  type Section,
} from "./portfolioDraft";
import "./portfolio.css";

type Props = {
  siteOrigin: string | null;
  onAdminError: (error: unknown) => boolean;
  onEditingChange: (state: { busy: boolean; dirty: boolean }) => void;
};

const sections = { identity: "Identidade", ...collections };
const descriptions = {
  identity: "Personalize a apresentação do agente e o perfil exibido no site.",
  projects: "Organize seus projetos. Os primeiros aparecem em destaque.",
  skills: "Apresente suas competências, a experiência e as tecnologias associadas.",
  services: "Defina quais serviços estão disponíveis e quais estão a caminho.",
  contacts: "Ordene os canais de contato por prioridade. O briefing direciona para o LinkedIn.",
  shortcuts: "Estes atalhos iniciam uma conversa na tela inicial.",
  guides: "Cadastre perguntas que o visitante pode experimentar na área Explorar.",
  rules: "Ajuste como o agente reconhece perguntas, responde e sugere próximos passos.",
};

type Pending = "draft" | "publish" | "restore" | "upload";
const pendingText = {
  draft: "Salvando…",
  publish: "Publicando…",
  restore: "Restaurando…",
  upload: "Convertendo imagem…",
};
const successText = {
  draft: "Rascunho salvo.",
  publish: "Portfólio publicado.",
  restore: "Versão anterior restaurada.",
};

function title(item: Rule | Entry) {
  return "title" in item
    ? item.title.pt || item.title.en || "Novo item"
    : (ruleLabels.get(item.id) ?? (item.id || "Nova intenção"));
}

function ItemList({
  items,
  section,
  onSelect,
  update,
}: {
  items: (Entry | Rule)[];
  section: Collection;
  onSelect: (index: number) => void;
  update: (items: (Entry | Rule)[]) => void;
}) {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();
  const results = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => {
      const terms =
        "title" in item
          ? [item.title.en, ...item.tags]
          : [item.id, ...item.phrases.pt, ...item.phrases.en];
      return [title(item), ...terms].some((value) => value.toLowerCase().includes(normalized));
    });

  function move(index: number, direction: -1 | 1) {
    const reordered = [...items];
    const next = index + direction;
    [reordered[next], reordered[index]] = [reordered[index], reordered[next]];
    update(reordered);
  }

  return (
    <>
      <div className="portfolio-toolbar">
        <input
          aria-label="Buscar nesta seção"
          type="search"
          value={query}
          placeholder="Buscar nesta seção"
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
        <button
          className="button"
          type="button"
          disabled={items.length >= 100}
          onClick={() => {
            update([...items, section === "rules" ? newRule() : newEntry(section)]);
            onSelect(items.length);
          }}
        >
          {section === "rules" ? "Nova intenção" : "Adicionar item"}
        </button>
      </div>
      {!results.length && (
        <p className="field-hint">
          {query ? "Nada encontrado. Tente outra busca." : "Crie o primeiro item desta seção."}
        </p>
      )}
      <ol className="page-list">
        {results.map(({ item, index }) => (
          <li className="portfolio-item" key={`${item.id}-${index}`}>
            <button type="button" className="page-list-item" onClick={() => onSelect(index)}>
              <span className="status-pill">{index + 1}</span>
              <span className="page-list-details">
                <strong>{title(item)}</strong>
                <small>{"title" in item ? item.description.pt : item.replies.pt[0]}</small>
              </span>
            </button>
            <RowActions
              index={index}
              label={section === "rules" ? "intenção" : "item"}
              last={index === items.length - 1}
              onMove={(direction) => move(index, direction)}
              onRemove={() => {
                if (window.confirm(`Remover “${title(item)}” deste rascunho?`))
                  update(items.filter((_, position) => position !== index));
              }}
            />
          </li>
        ))}
      </ol>
    </>
  );
}

function Editor({
  initial,
  siteOrigin,
  onAdminError,
  onEditingChange,
  onReload,
}: Props & { initial: PortfolioEditor; onReload: () => void }) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial.draft);
  const [section, setSection] = useState<Section>("identity");
  const [selection, setSelection] = useState<number>();
  const [pending, setPending] = useState<Pending>();
  const [problem, setProblem] = useState("");
  const [conflict, setConflict] = useState(false);
  const [notice, setNotice] = useState("");
  const [preview, setPreview] = useState<Portfolio>();
  const dirty = saved.draft !== draft;
  const busy = Boolean(pending);
  const collection = section !== "identity" ? draft[section] : null;
  const current = selection !== undefined ? collection?.[selection] : null;

  useEffect(() => onEditingChange({ busy, dirty }), [busy, dirty, onEditingChange]);
  useEffect(() => () => onEditingChange({ busy: false, dirty: false }), [onEditingChange]);
  useEffect(() => {
    if (!dirty && !busy) return;
    function preventExit(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", preventExit);
    return () => window.removeEventListener("beforeunload", preventExit);
  }, [dirty, busy]);

  function update(patch: Partial<Portfolio>) {
    setDraft({ ...draft, ...patch });
    setNotice("");
    if (!conflict) setProblem("");
  }

  function changeItem(value: Rule | Entry) {
    update({ [section]: collection?.map((item, index) => (index === selection ? value : item)) });
  }

  function onProcessing(active: boolean) {
    setPending(active ? "upload" : undefined);
  }

  async function run(action: "draft" | "publish" | "restore" | "preview") {
    const clean = normalizePortfolio(draft);
    if (action !== "restore") {
      const issue = draftIssue(clean);
      if (issue) {
        setNotice("");
        setProblem(issue.message);
        setSection(issue.section);
        setSelection(issue.index);
        return;
      }
    }
    if (action === "preview") {
      setPreview(clean);
      return;
    }
    if (
      action === "restore" &&
      !window.confirm("Publicar a versão anterior agora e substituir o rascunho atual?")
    )
      return;
    setPending(action);
    setProblem("");
    setNotice("");
    try {
      let result = saved;
      if (action !== "restore" && dirty) {
        result = await savePortfolio(result.revision, clean);
        setSaved(result);
        setDraft(result.draft);
      }
      if (action !== "draft") {
        result = await publishPortfolio(result.revision, action);
        setSaved(result);
        setDraft(result.draft);
        if (action === "restore") setSelection(undefined);
      }
      setNotice(successText[action]);
    } catch (error) {
      if (!onAdminError(error)) {
        setConflict(error instanceof ApiError && error.status === 409);
        setProblem(getErrorMessage(error));
      }
    } finally {
      setPending(undefined);
    }
  }

  return (
    <div className="portfolio-editor">
      <div className="portfolio-toolbar">
        <div className="workspace-title">
          <h1>Portfólio</h1>
          <span className={`status-pill${saved.published ? " status-pill--public" : ""}`}>
            {saved.published ? "Publicado" : "Rascunho"}
          </span>
        </div>
        <a
          className="button button--quiet"
          href="/admin"
          onClick={(event) => {
            if (busy) event.preventDefault();
          }}
        >
          Voltar às páginas de links
        </a>
      </div>
      <div className="portfolio-controls panel">
        <div className="portfolio-toolbar">
          <p role="status" className="field-hint">
            {pending
              ? pendingText[pending]
              : notice || (dirty ? "Alterações não salvas" : `Revisão ${saved.revision}`)}
          </p>
          <div className="publication-actions">
            {siteOrigin && (
              <button
                type="button"
                className="button"
                disabled={busy}
                onClick={() => void run("preview")}
              >
                Simulador
              </button>
            )}
            <button
              type="button"
              className="button"
              disabled={busy || !dirty || conflict}
              onClick={() => void run("draft")}
            >
              Salvar rascunho
            </button>
            <button
              type="button"
              className="button button--primary"
              disabled={busy || conflict}
              onClick={() => void run("publish")}
            >
              Publicar portfólio
            </button>
          </div>
        </div>
        {problem && (
          <div role="alert" className="notice notice--error">
            <p>{problem}</p>
            {conflict && (
              <button
                className="button button--small"
                type="button"
                onClick={() => {
                  if (
                    !dirty ||
                    window.confirm("Descartar alterações locais e carregar a revisão mais recente?")
                  )
                    onReload();
                }}
              >
                Recarregar revisão
              </button>
            )}
          </div>
        )}
      </div>
      <fieldset disabled={busy} className="editor-fields portfolio-layout" aria-busy={busy}>
        <nav className="panel portfolio-menu" aria-label="Seções do portfólio">
          {(Object.keys(sections) as Section[]).map((id) => (
            <button
              type="button"
              key={id}
              aria-current={section === id ? "page" : undefined}
              onClick={() => {
                setSection(id);
                setSelection(undefined);
              }}
            >
              {sections[id]}
              {id !== "identity" && <span>{draft[id].length}</span>}
            </button>
          ))}
        </nav>
        <section className="panel editor-section" aria-labelledby="portfolio-heading">
          <h2 id="portfolio-heading">{sections[section]}</h2>
          <p className="field-hint">{descriptions[section]}</p>
          {section === "identity" ? (
            <IdentityFields value={draft} update={update} onProcessing={onProcessing} />
          ) : current ? (
            <>
              <div className="portfolio-toolbar">
                <strong>{title(current)}</strong>
                <button
                  className="button button--small"
                  type="button"
                  onClick={() => setSelection(undefined)}
                >
                  Voltar à lista
                </button>
              </div>
              {"phrases" in current ? (
                <RuleFields
                  key={selection}
                  value={current}
                  custom={
                    !ruleLabels.has(current.id) ||
                    draft.rules.some((rule, index) => index !== selection && rule.id === current.id)
                  }
                  onChange={changeItem}
                />
              ) : (
                <EntryFields
                  value={current}
                  section={section}
                  onChange={changeItem}
                  onProcessing={onProcessing}
                />
              )}
            </>
          ) : (
            <ItemList
              key={section}
              items={draft[section]}
              section={section}
              onSelect={setSelection}
              update={(items) => update({ [section]: items })}
            />
          )}
        </section>
      </fieldset>
      {!siteOrigin && (
        <p className="notice">
          Configure a origem do site no painel para ativar o simulador privado.
        </p>
      )}
      {saved.canRestore && (
        <div className="portfolio-toolbar panel">
          <p className="field-hint">
            A restauração substitui o rascunho e a versão pública pela publicação anterior.
          </p>
          <button
            className="button button--danger"
            type="button"
            disabled={busy || conflict}
            onClick={() => void run("restore")}
          >
            Restaurar versão anterior
          </button>
        </div>
      )}
      {siteOrigin && preview && (
        <PortfolioPreview
          origin={siteOrigin}
          draft={preview}
          onClose={() => setPreview(undefined)}
        />
      )}
    </div>
  );
}

export function PortfolioWorkspace(props: Props) {
  const { onAdminError } = props;
  const [current, setCurrent] = useState<PortfolioEditor>();
  const [error, setError] = useState("");
  useEffect(() => {
    if (current || error) return;
    const controller = new AbortController();
    loadPortfolio(controller.signal).then(
      (value) => {
        if (!controller.signal.aborted) setCurrent(value);
      },
      (problem: unknown) => {
        if (!controller.signal.aborted && !onAdminError(problem))
          setError(getErrorMessage(problem));
      },
    );
    return () => controller.abort();
  }, [current, error, onAdminError]);
  if (current)
    return <Editor {...props} initial={current} onReload={() => setCurrent(undefined)} />;
  if (error)
    return (
      <div className="panel">
        <p className="notice notice--error" role="alert">
          {error}
        </p>
        <button className="button" type="button" onClick={() => setError("")}>
          Tentar novamente
        </button>
      </div>
    );
  return (
    <div className="admin-loading panel" role="status">
      Carregando portfólio…
      <div className="skeleton skeleton-button" aria-hidden="true" />
    </div>
  );
}
