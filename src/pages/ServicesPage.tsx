import { ArrowUpRight } from "iconoir-react";
import { Link } from "react-router-dom";
import { Tile } from "@/components/workspace/Marks";
import { type Entry, initialPortfolio, isPortfolioUrl, type Locale } from "@/data/portfolio";
import { destination, servicePath } from "@/data/services";
import { routes } from "@/routes/routes";

export function ServicesPage({
  items = initialPortfolio.services,
  locale = "en",
}: {
  items?: Entry[];
  locale?: Locale;
}) {
  const pt = locale === "pt";
  return (
    <div className="card-grid">
      {items.map((item) => {
        const url = destination(item);
        const content = (
          <>
            <span className="card-row">
              <Tile item={item} />
              <strong>{item.title[locale]}</strong>
              <ArrowUpRight width={17} height={17} />
            </span>
            <span className="description">{item.description[locale]}</span>
            <span className="status" data-state={item.status}>
              {item.status === "planned"
                ? pt
                  ? "Em breve"
                  : "Coming soon"
                : item.status === "active"
                  ? pt
                    ? "Em desenvolvimento"
                    : "In progress"
                  : pt
                    ? "Disponível"
                    : "Available"}
            </span>
          </>
        );
        return url && (!item.url || isPortfolioUrl(url, true)) ? (
          <a
            key={item.id}
            className="app-card"
            href={url}
            aria-label={item.title[locale]}
            target="_blank"
            rel="noreferrer"
          >
            {content}
          </a>
        ) : (
          <Link
            key={item.id}
            className="app-card"
            aria-label={item.title[locale]}
            to={servicePath(item.id)}
          >
            {content}
          </Link>
        );
      })}
    </div>
  );
}

export function ServiceDetails({
  item,
  locale,
  send,
}: {
  item: Entry;
  locale: Locale;
  send: (s: string) => void;
}) {
  const pt = locale === "pt";
  return (
    <main className="catalog">
      <Link className="muted" to={routes.services}>
        {pt ? "Voltar para Serviços" : "Back to Services"}
      </Link>
      <div className="service-info">
        <Tile item={item} />
        <h1>{item.title[locale]}</h1>
        <p>{item.description[locale]}</p>
        {item.status === "planned" && <strong>{pt ? "Em breve" : "Coming soon"}</strong>}
        <button type="button" className="primary" onClick={() => send("/contact")}>
          {pt ? "Entrar em contato" : "Get in touch"}
        </button>
      </div>
    </main>
  );
}
