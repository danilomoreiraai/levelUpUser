import { ArrowUpRight, ChatLines, Check, Copy, Search, SparksSolid } from "iconoir-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { Composer, type Preferences } from "@/components/workspace/Composer";
import { Mark, Tile } from "@/components/workspace/Marks";
import { isPortfolioUrl } from "@/data/portfolio";
import { destination, servicePath } from "@/data/services";
import type { Actions, Thread, Turn } from "@/lib/threads";

function CopyText({ value, pt }: { value: string; pt: boolean }) {
  const [state, setState] = useState<"copied" | "failed" | "idle">("idle");
  return (
    <button
      type="button"
      className="copy-button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setState("copied");
        } catch {
          setState("failed");
        }
        setTimeout(() => setState("idle"), 2200);
      }}
    >
      {state === "copied" ? <Check /> : <Copy />}
      {state === "copied"
        ? pt
          ? "Copiado"
          : "Copied"
        : state === "failed"
          ? pt
            ? "Selecione e copie o texto"
            : "Select and copy the text"
          : pt
            ? "Copiar"
            : "Copy"}
    </button>
  );
}
function Brief({ value, pt }: { value: string; pt: boolean }) {
  const [brief, setBrief] = useState(value);
  return (
    <div className="brief">
      <textarea
        aria-label="Briefing"
        rows={5}
        value={brief}
        onChange={(event) => setBrief(event.target.value)}
      />
      <CopyText pt={pt} value={brief} />
    </div>
  );
}
function Response({
  turn,
  animate,
  data,
  send,
  preview,
}: Actions & { turn: Turn; animate: boolean }) {
  const { locale } = turn;
  const pt = locale === "pt";
  const reduced = useReducedMotion();
  const [count, setCount] = useState(animate && !reduced ? 0 : turn.text.length);
  const showing = animate && !reduced && count < turn.text.length;
  const el = useRef<HTMLElement>(null);
  useEffect(() => {
    if (animate) el.current?.scrollIntoView({ block: "start" });
  }, [animate]);
  useEffect(() => {
    if (!showing) return;
    const timer = setInterval(
      () => setCount((x) => x + Math.max(3, Math.ceil(turn.text.length / 45))),
      28,
    );
    return () => clearInterval(timer);
  }, [showing, turn.text]);
  const names: Record<string, string> = {
    projects: pt ? "projetos" : "projects",
    skills: "skills",
    contacts: pt ? "contatos" : "contacts",
    services: pt ? "serviços" : "services",
    socials: pt ? "redes sociais" : "socials",
  };
  const lists = [...new Set(turn.results.map((result) => names[result.list]))];
  return (
    <article className="turn" ref={el} lang={locale}>
      <p className="question">{turn.question}</p>
      <div className="agent-name">
        <SparksSolid width={18} height={18} />
        {data.brand}
      </div>
      {!!lists.length && (
        <details className="trace">
          <summary>
            <Search width={14} height={14} />
            {pt ? "Consulta em " : "Searched "}
            {lists.join(", ")} <span>· {turn.results.length}</span>
          </summary>
          <p>
            {turn.results
              .map((result) => data[result.list]?.find((i) => i.id === result.id)?.title[locale])
              .filter(Boolean)
              .join(" · ")}
          </p>
        </details>
      )}
      {preview && (
        <div className="diagnostic">
          <strong>{turn.intents.join(" + ")}</strong> · {locale.toUpperCase()} ·{" "}
          {turn.matched.join(", ") || (pt ? "Contexto ou comando" : "Context or command")}
        </div>
      )}
      <div aria-live="polite" aria-busy={showing} className="answer-text">
        {showing ? turn.text.slice(0, count) : turn.text}
      </div>
      {showing ? (
        <button type="button" className="muted" onClick={() => setCount(turn.text.length)}>
          {pt ? "Mostrar tudo" : "Show all"}
        </button>
      ) : (
        <>
          {turn.brief && <Brief value={turn.brief} pt={pt} />}
          <div className="results">
            {turn.results.map(({ list, id }) => {
              const item = data[list]?.find((i) => i.id === id);
              if (!item) return null;
              const url = list === "services" ? destination(item) : item.url;
              const content = (
                <>
                  <Tile item={item} />
                  <span>
                    <strong>{item.title[locale]}</strong>
                    <small>{item.description[locale]}</small>
                  </span>
                  <ArrowUpRight width={16} height={16} />
                </>
              );
              const key = list + ":" + id;
              if (
                url &&
                (isPortfolioUrl(url, true) ||
                  (list === "services" && url === destination({ ...item, url: "" })))
              )
                return (
                  <a key={key} href={url} target="_blank" rel="noreferrer">
                    {content}
                  </a>
                );
              if (list === "services")
                return (
                  <Link key={key} to={servicePath(id)}>
                    {content}
                  </Link>
                );
              return (
                <button
                  type="button"
                  key={key}
                  onClick={() =>
                    send(
                      list === "skills"
                        ? (pt ? "Quais projetos usam " : "Which projects use ") +
                            item.title[locale] +
                            "?"
                        : item.title[locale],
                    )
                  }
                >
                  {content}
                </button>
              );
            })}
          </div>
          {!turn.brief && <CopyText value={turn.text} pt={pt} />}
          <div className="follow-ups">
            {turn.suggestions.map((s) => (
              <button type="button" key={s} onClick={() => send(s)}>
                {s}
              </button>
            ))}
          </div>
        </>
      )}
    </article>
  );
}

type Props = Actions &
  Preferences & {
    thread?: Thread;
    recent?: Thread;
    onResume: (thread: Thread) => void;
    latest: string;
  };
export function HomePage(props: Props) {
  const { data, locale, thread, recent, onResume, send, latest } = props;
  const pt = locale === "pt";
  const hour = new Date().getHours();
  const period =
    hour < 12
      ? pt
        ? "Bom dia"
        : "Good morning"
      : hour < 18
        ? pt
          ? "Boa tarde"
          : "Good afternoon"
        : pt
          ? "Boa noite"
          : "Good evening";
  const opener = data.guides[0];
  const last = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (thread && thread.turns[thread.turns.length - 1]?.id !== latest)
      last.current?.scrollIntoView({ block: "end" });
  }, [thread, latest]);
  if (thread)
    return (
      <main className="conversation">
        <h1 className="sr-only">
          {pt ? "Conversa com " : "Chat with "}
          {data.brand}
        </h1>
        <div className="chat-log">
          {thread.turns.map((turn) => (
            <Response {...props} key={turn.id} turn={turn} animate={latest === turn.id} />
          ))}
          <div ref={last} />
        </div>
        <Composer key={thread.id} {...props} />
      </main>
    );
  return (
    <main className="welcome">
      <div className="welcome-center">
        <div className="welcome-mark" aria-hidden="true">
          <Mark name="agent" size={38} />
        </div>
        <h1>
          {data.greeting[locale].replace(/\{period\}/g, period)} <strong>{data.brand}.</strong>
        </h1>
        <p>{data.intro[locale]}</p>
        {(recent || opener) && (
          <button
            type="button"
            className="resume"
            onClick={() => (recent ? onResume(recent) : send(opener.description[locale]))}
          >
            <span>
              <ChatLines width={24} height={24} />
            </span>
            <span>
              {recent
                ? pt
                  ? "Continuar de onde parou"
                  : "Pick up where you left off"
                : pt
                  ? "Sugestão para começar"
                  : "Suggested conversation"}
              <b>{recent ? recent.turns[0].question : opener.description[locale]}</b>
            </span>
          </button>
        )}
        <Composer {...props} />
        <div className="shortcuts">
          {data.shortcuts.map((s) => (
            <button
              type="button"
              key={s.id}
              title={s.description[locale]}
              onClick={() => {
                const surprise =
                  s.id === "surprise" && data.guides.length
                    ? data.guides[Math.floor(Math.random() * data.guides.length)]
                    : s;
                send(surprise.description[locale]);
              }}
            >
              <span data-symbol={s.icon}>
                <Mark name={s.icon} size={14} />
              </span>
              {s.title[locale]}
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
