import { ArrowUpRight, NavArrowRight, Search, Xmark } from "iconoir-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ProfilePhoto } from "@/components/avatar/ProfilePhoto";
import { Mark, Tile } from "@/components/workspace/Marks";
import { type Actions, fold } from "@/lib/threads";
import { routes } from "@/routes/routes";

export function Explore({ data, locale, send, about }: Actions & { about?: boolean }) {
  const pt = locale === "pt";
  const [tab, setTab] = useState(0);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [selectedResource, setSelectedResource] = useState("");
  const resourceHeading = useRef<HTMLHeadingElement>(null);
  const resourceTrigger = useRef<HTMLButtonElement | null>(null);
  const options = pt ? ["Descobrir", "Guias", "Recursos"] : ["Discover", "Guides", "Resources"];
  const pool = tab === 2 ? data.shortcuts : data.guides;
  const tags = Array.from(new Set(pool.flatMap((item) => item.tags)));
  const filtered = pool.filter(
    (item) =>
      (!tag || item.tags.includes(tag)) &&
      fold(item.title[locale] + " " + item.description[locale]).includes(fold(query)),
  );
  const resource = tab === 2 ? filtered.find((item) => item.id === selectedResource) : undefined;
  useEffect(() => {
    if (resource) resourceHeading.current?.focus();
  }, [resource]);

  function closeResource() {
    setSelectedResource("");
    resourceTrigger.current?.focus();
  }
  if (about)
    return (
      <main className="explore about-page">
        <h1>
          {pt ? "Sobre" : "About"} {data.brand}
        </h1>
        <div className="feature">
          <div className="feature-image">
            <ProfilePhoto src={data.portrait} name={data.owner} />
            <strong>{data.owner}</strong>
          </div>
          <div className="bio">
            <p>{data.bio[locale]}</p>
            <p>
              {pt
                ? "Este portfólio interativo usa informações selecionadas pelo Danilo. As respostas são montadas no seu navegador, sem IA generativa."
                : "This interactive portfolio uses information curated by Danilo. Responses are assembled in your browser without generative AI."}
            </p>
            <button type="button" className="primary" onClick={() => send("/contact")}>
              {pt ? "Falar com o Danilo" : "Contact Danilo"}
            </button>
          </div>
        </div>
        <div className="legal-links">
          <Link to={routes.privacy}>{pt ? "Privacidade" : "Privacy Policy"}</Link>
          <Link to={routes.terms}>{pt ? "Termos de uso" : "Terms of Service"}</Link>
        </div>
      </main>
    );
  return (
    <main className="explore">
      <header>
        <div>
          <h1>{pt ? "Explorar e aprender" : "Explore & Learn"}</h1>
          <p>
            {pt ? "Descubra o que você pode perguntar à " : "Find out what you can ask "}
            {data.brand}.
          </p>
        </div>
        <div className="glass segments">
          {options.map((option, i) => (
            <button
              type="button"
              key={option}
              aria-pressed={i === tab}
              onClick={() => {
                setTab(i);
                setTag("");
                setQuery("");
                setSelectedResource("");
              }}
            >
              {option}
            </button>
          ))}
        </div>
      </header>
      {tab !== 1 && (
        <div className="guide-search">
          <h2>{pt ? "Por onde você quer começar?" : "What would you like to explore?"}</h2>
          <label>
            <Search width={15} height={15} />
            <input
              type="search"
              aria-label={pt ? "Buscar perguntas" : "Search prompts"}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                pt
                  ? "“Quais projetos usam React?” ou “Contato”"
                  : "“Which projects use React?” or “Contact”"
              }
            />
          </label>
        </div>
      )}
      {!tab && !query && (
        <div className="feature">
          <Link to={routes.about} className="feature-image">
            <Mark name="agent" size={40} />
            <strong>{data.brand}</strong>
            <p>
              {pt
                ? "Conheça a história por trás dos projetos."
                : "Meet the person behind the projects."}
            </p>
          </Link>
          <div className="guide-list">
            {data.guides.slice(0, 3).map((guide) => (
              <button type="button" key={guide.id} onClick={() => send(guide.description[locale])}>
                <Mark name={guide.icon} size={26} />
                <span>
                  <b>{guide.title[locale]}</b>
                  <small>{guide.description[locale]}</small>
                </span>
                <NavArrowRight width={17} height={17} />
              </button>
            ))}
          </div>
        </div>
      )}
      <h3>
        {tab === 1
          ? pt
            ? "Guias interativos"
            : "Guided conversations"
          : tab === 2
            ? pt
              ? "Coleções e recursos"
              : "Collections & resources"
            : pt
              ? "Descubra a LevelUp User"
              : "Discover LevelUp User"}
      </h3>
      <p>
        {pt
          ? "Escolha uma pergunta para começar a conversar."
          : "Select a prompt to start a conversation."}
      </p>
      {tab === 1 && (
        <button type="button" className="guide-feature app-card" onClick={() => send("/brief")}>
          <Tile item={{ ...data.guides[0], image: "", icon: "brief" }} />
          <span>
            <b>{pt ? "Criar briefing" : "Create a brief"}</b>
            <small>
              {pt
                ? "Três perguntas para definir seu projeto"
                : "Three questions to define your project"}
            </small>
          </span>
          <span className="primary">{pt ? "Começar" : "Start"}</span>
        </button>
      )}
      {tab === 0 && !!tags.length && (
        <div className="guide-filters">
          {["", ...tags].map((t) => (
            <button
              type="button"
              className="glass"
              key={t}
              aria-pressed={tag === t}
              onClick={() => setTag(t)}
            >
              {data.shortcuts.find((item) => item.id === t)?.title[locale] ||
                t ||
                (pt ? "Todos" : "All")}
            </button>
          ))}
        </div>
      )}
      <div className={resource ? "guide-resources has-resource" : "guide-resources"}>
        <div className="guide-grid">
          {filtered.map((guide) => (
            <button
              key={guide.id}
              type="button"
              aria-expanded={tab === 2 ? resource?.id === guide.id : undefined}
              onClick={(event) => {
                if (tab !== 2) {
                  send(guide.description[locale]);
                  return;
                }
                resourceTrigger.current = event.currentTarget;
                setSelectedResource(resource?.id === guide.id ? "" : guide.id);
              }}
            >
              <span>
                <Tile item={guide} />
                <ArrowUpRight width={14} height={14} />
              </span>
              <b>{guide.title[locale]}</b>
              <small>{guide.description[locale]}</small>
            </button>
          ))}
        </div>
        {resource && (
          <section
            className="resource-reader"
            aria-labelledby="resource-heading"
            onKeyDown={(event) => {
              if (event.key === "Escape") closeResource();
            }}
          >
            <header>
              <Tile item={resource} />
              <button
                type="button"
                className="glass"
                aria-label={pt ? "Fechar recurso" : "Close resource"}
                onClick={closeResource}
              >
                <Xmark width={18} height={18} />
              </button>
            </header>
            <h2 id="resource-heading" ref={resourceHeading} tabIndex={-1}>
              {resource.title[locale]}
            </h2>
            <p>{resource.description[locale]}</p>
            <button
              type="button"
              className="primary"
              onClick={() => send(resource.description[locale])}
            >
              {pt ? "Abrir na conversa" : "Open in chat"}
            </button>
          </section>
        )}
      </div>
      {!filtered.length && (
        <p role="status">{pt ? "Nenhuma pergunta encontrada." : "No prompts found."}</p>
      )}
    </main>
  );
}
