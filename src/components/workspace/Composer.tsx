import { ArrowUp, Folder, IosSettings, NavArrowDown, Plus, Terminal } from "iconoir-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { Actions } from "@/lib/threads";

export type Preferences = {
  detail: "auto" | "brief" | "full";
  setDetail: (value: Preferences["detail"]) => void;
  project: string;
  setProject: (value: string) => void;
};
export function Composer({
  data,
  locale,
  send,
  detail,
  setDetail,
  project,
  setProject,
}: Actions & Preferences) {
  const pt = locale === "pt";
  const [value, setValue] = useState("");
  const [show, setShow] = useState(false);
  const [index, setIndex] = useState(0);
  const input = useRef<HTMLTextAreaElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const commands = [
    ["/apps", pt ? "Ver projetos" : "Browse projects"],
    ["/skills", pt ? "Explorar tecnologias" : "Explore technologies"],
    ["/services", pt ? "Conhecer serviços" : "Discover services"],
    ["/contact", pt ? "Falar com o Danilo" : "Contact Danilo"],
    ["/socials", pt ? "Ver redes sociais" : "View social profiles"],
    ["/about", pt ? "Sobre a marca" : "About us"],
    ["/brief", pt ? "Preparar briefing" : "Start a project brief"],
    ["/help", pt ? "Ajuda" : "Help"],
  ].filter(([cmd]) => show || cmd.startsWith(value.toLowerCase()));
  const visible = (show || value.startsWith("/")) && !!commands.length;
  useEffect(() => {
    function outside(e: PointerEvent) {
      if (!container.current?.contains(e.target as Node)) setShow(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  const submit = (text: string) => {
    if (!text.trim()) return;
    send(text);
    setValue("");
    setShow(false);
    setIndex(0);
    if (input.current) {
      input.current.style.height = "";
      input.current.focus();
    }
  };
  return (
    <div className="composer-wrap" ref={container}>
      {visible && (
        <fieldset className="commands" aria-label={pt ? "Comandos" : "Commands"}>
          {commands.map(([cmd, description], i) => (
            <button
              type="button"
              className={index === i ? "selected" : ""}
              key={cmd}
              onClick={() => submit(cmd)}
            >
              <Terminal width={16} height={16} />
              <code>{cmd}</code>
              <span>{description}</span>
            </button>
          ))}
        </fieldset>
      )}
      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          submit(value);
        }}
      >
        <textarea
          maxLength={2000}
          aria-label={pt ? "Mensagem" : "Message"}
          rows={1}
          placeholder={
            pt ? "Pergunte ou digite / para comandos" : "Ask a question or type / for commands"
          }
          value={value}
          ref={input}
          onChange={(event) => {
            const el = event.target;
            setValue(el.value);
            setShow(false);
            setIndex(0);
            el.style.height = "auto";
            el.style.height = Math.min(el.scrollHeight, 120) + "px";
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Escape") {
              setShow(false);
              if (value.startsWith("/")) setValue("");
              return;
            }
            if (visible && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
              e.preventDefault();
              setIndex(
                (index + (e.key === "ArrowDown" ? 1 : -1) + commands.length) % commands.length,
              );
              return;
            }
            if (e.key === "Tab" && visible && !e.shiftKey) {
              e.preventDefault();
              setValue(commands[index]?.[0] + " ");
              setShow(false);
              return;
            }
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit(visible ? commands[index][0] : value);
            }
          }}
        />
        <div className="composer-controls">
          <button
            type="button"
            className="add-command"
            aria-expanded={visible}
            title={pt ? "Comandos" : "Commands"}
            onClick={() => {
              setShow(!show);
              setIndex(0);
              input.current?.focus();
            }}
          >
            <Plus width={19} height={19} />
          </button>
          <label className="context-select">
            <Folder width={17} height={17} />
            <span>
              {data.projects.find((item) => item.id === project)?.title[locale] || data.brand}
            </span>
            <select
              aria-label={pt ? "Contexto do projeto" : "Project context"}
              value={project}
              onChange={(e) => setProject(e.target.value)}
            >
              <option value="">{data.brand}</option>
              {data.projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title[locale]}
                </option>
              ))}
            </select>
          </label>
          <div className="count" title={pt ? "Espaço usado" : "Characters used"}>
            <progress
              className="sr-only"
              aria-label={pt ? "Espaço usado" : "Characters used"}
              max="2000"
              value={value.length}
            />
            <span
              className="count-dial"
              aria-hidden="true"
              style={{ "--used": `${value.length / 20}%` } as CSSProperties}
            />
            {Math.ceil(value.length / 20)}%
          </div>
          <label className="detail-select">
            <IosSettings width={16} height={16} />
            <span>{pt ? "Resposta" : "Reply"}</span>
            <b>
              {detail === "auto"
                ? "Auto"
                : detail === "brief"
                  ? pt
                    ? "Curta"
                    : "Brief"
                  : pt
                    ? "Detalhada"
                    : "Detailed"}
            </b>
            <NavArrowDown width={13} height={13} />
            <select
              aria-label={pt ? "Formato da resposta" : "Response length"}
              value={detail}
              onChange={(e) => setDetail(e.target.value as Preferences["detail"])}
            >
              <option value="auto">Auto</option>
              <option value="brief">{pt ? "Curta" : "Brief"}</option>
              <option value="full">{pt ? "Detalhada" : "Detailed"}</option>
            </select>
          </label>
          <button
            type="submit"
            disabled={!value.trim()}
            className="submit"
            title={pt ? "Enviar" : "Send"}
          >
            <ArrowUp width={17} height={17} />
          </button>
        </div>
      </form>
    </div>
  );
}
