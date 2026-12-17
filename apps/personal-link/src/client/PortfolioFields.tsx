import { useId, useState } from "react";
import type { Entry, Locale, Localized, Portfolio, Rule } from "../shared/portfolio";

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  max?: number;
  rows?: number;
};

function Field({ label, value, onChange, max, rows }: FieldProps) {
  const id = useId();
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      {rows ? (
        <textarea
          id={id}
          rows={rows}
          value={value}
          maxLength={max}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
      ) : (
        <input
          id={id}
          type="text"
          value={value}
          maxLength={max}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
      )}
    </label>
  );
}

function Bilingual({
  label,
  value,
  onChange,
  ...settings
}: Omit<FieldProps, "value" | "onChange"> & {
  value: Localized;
  onChange: (value: Localized) => void;
}) {
  return (
    <div className="portfolio-pair">
      {(["pt", "en"] satisfies Locale[]).map((lang) => (
        <Field
          key={lang}
          label={`${label} (${lang.toUpperCase()})`}
          value={value[lang]}
          onChange={(next) => onChange({ ...value, [lang]: next })}
          {...settings}
        />
      ))}
    </div>
  );
}

async function encodeImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (context) {
      for (const width of [768, 512, 320]) {
        const scale = Math.min(1, width / Math.max(bitmap.width, bitmap.height));
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        const data = canvas.toDataURL("image/webp", 0.84);
        if (data.startsWith("data:image/webp;base64,") && data.length <= 133_333) return data;
      }
    }
    throw new Error("Falha ao converter imagem em WebP.");
  } finally {
    bitmap.close();
  }
}

type MediaProps = { onProcessing: (busy: boolean) => void };

function ImageField({ label, value, onChange, onProcessing }: FieldProps & MediaProps) {
  const [problem, setProblem] = useState("");
  const embedded = value.startsWith("data:image/webp;base64,");
  async function upload(file: File) {
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      setProblem("Escolha um arquivo JPEG, PNG ou WebP de até 5 MB.");
      return;
    }
    onProcessing(true);
    setProblem("");
    try {
      onChange(await encodeImage(file));
    } catch {
      setProblem("Não foi possível converter a imagem em WebP. Tente outro arquivo ou use a URL.");
    } finally {
      onProcessing(false);
    }
  }

  return (
    <>
      <div className="portfolio-pair">
        {embedded ? (
          <div className="image-selection">
            <img width={64} height={64} alt={label} src={value} />
            <button type="button" className="button button--small" onClick={() => onChange("")}>
              Remover imagem
            </button>
          </div>
        ) : (
          <Field label={`${label} · URL opcional`} max={2048} value={value} onChange={onChange} />
        )}
        <label className="field">
          <span>Enviar {label.toLowerCase()}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) void upload(file);
            }}
          />
        </label>
      </div>
      {problem && (
        <p role="alert" className="notice notice--error">
          {problem}
        </p>
      )}
    </>
  );
}

export function IdentityFields({
  value,
  update,
  onProcessing,
}: MediaProps & {
  value: Portfolio;
  update: (patch: Partial<Portfolio>) => void;
}) {
  return (
    <>
      <div className="portfolio-pair">
        <Field
          label="Marca"
          max={120}
          value={value.brand}
          onChange={(brand) => update({ brand })}
        />
        <Field label="Nome" max={120} value={value.owner} onChange={(owner) => update({ owner })} />
      </div>
      <ImageField
        label="Foto de perfil"
        value={value.portrait}
        onChange={(portrait) => update({ portrait })}
        onProcessing={onProcessing}
      />
      <Bilingual
        label="Saudação"
        value={value.greeting}
        onChange={(greeting) => update({ greeting })}
        max={300}
      />
      <p className="field-hint">
        Use <code>{"{period}"}</code> para saudar conforme o horário. O nome da marca entra
        automaticamente ao final.
      </p>
      <Bilingual
        label="Frase de abertura"
        value={value.intro}
        onChange={(intro) => update({ intro })}
        rows={3}
        max={3000}
      />
      <Bilingual
        label="Sobre"
        value={value.bio}
        onChange={(bio) => update({ bio })}
        rows={6}
        max={3000}
      />
    </>
  );
}

const icons = [
  "react",
  "typescript",
  "vite",
  "tailwind",
  "router",
  "sentry",
  "projects",
  "skills",
  "services",
  "contacts",
  "socials",
  "about",
  "surprise",
  "help",
  "code",
  "globe",
  "fitness",
  "car",
  "moon",
  "calendar",
  "link",
  "qr",
  "trip",
  "home",
  "instagram",
  "linkedin",
  "youtube",
  "github",
  "tiktok",
  "x",
  "brief",
];

export function EntryFields({
  value,
  onChange,
  onProcessing,
  section,
}: MediaProps & {
  value: Entry;
  onChange: (value: Entry) => void;
  section: string;
}) {
  function update(patch: Partial<Entry>) {
    onChange({ ...value, ...patch });
  }
  const prompt = section === "shortcuts" || section === "guides";
  const status = section === "projects" || section === "services";
  return (
    <>
      <Bilingual
        label="Título"
        value={value.title}
        onChange={(title) => update({ title })}
        max={120}
      />
      <Bilingual
        label={prompt ? "Pergunta" : "Descrição"}
        value={value.description}
        onChange={(description) => update({ description })}
        max={3000}
        rows={4}
      />
      <div className="portfolio-pair">
        <label className="field">
          <span>Ícone</span>
          <select
            value={value.icon}
            onChange={(event) => update({ icon: event.currentTarget.value })}
          >
            {!icons.includes(value.icon) && <option>{value.icon}</option>}
            {icons.map((icon) => (
              <option key={icon}>{icon}</option>
            ))}
          </select>
        </label>
        {status && (
          <label className="field">
            <span>Status</span>
            <select
              value={value.status ?? ""}
              onChange={(event) => update({ status: event.currentTarget.value as Entry["status"] })}
            >
              {!value.status && (
                <option value="" disabled>
                  Escolha
                </option>
              )}
              <option value="live">{section === "projects" ? "Entregue" : "Disponível"}</option>
              <option value="active">Em andamento</option>
              <option value="planned">Planejado</option>
            </select>
          </label>
        )}
        {!prompt && (
          <Field
            label="Link"
            max={2048}
            value={value.url ?? ""}
            onChange={(url) => update({ url: url || undefined })}
          />
        )}
        <Field
          label="Tags separadas por vírgula"
          value={value.tags.join(",")}
          onChange={(tags) => update({ tags: tags ? tags.split(",") : [] })}
        />
      </div>
      {["skills", "projects"].includes(section) && (
        <p className="field-hint">
          Use a mesma tag nos projetos e nas skills para associá-los. Por exemplo, React.
        </p>
      )}
      <ImageField
        label="Imagem"
        value={value.image ?? ""}
        onChange={(image) => update({ image: image || undefined })}
        onProcessing={onProcessing}
      />
    </>
  );
}

const ruleFields = {
  phrases: "Perguntas e sinônimos",
  replies: "Variações da resposta",
  suggestions: "Sugestões de continuação",
} as const;

export function RuleFields({
  value,
  onChange,
  custom,
}: {
  value: Rule;
  onChange: (value: Rule) => void;
  custom: boolean;
}) {
  // A new name may temporarily equal a built-in ID while typing.
  const [editableId] = useState(custom);
  return (
    <>
      {editableId && (
        <Field
          label="Identificador da intenção"
          value={value.id}
          onChange={(id) => onChange({ ...value, id })}
          max={64}
        />
      )}
      <p className="field-hint">
        Insira uma opção por linha em cada idioma. O agente escolhe uma das respostas e acrescenta
        os resultados da consulta quando houver.
      </p>
      {(Object.keys(ruleFields) as (keyof typeof ruleFields)[]).map((key) => (
        <Bilingual
          key={key}
          label={ruleFields[key]}
          value={{ pt: value[key].pt.join("\n"), en: value[key].en.join("\n") }}
          rows={key === "suggestions" ? 3 : 6}
          onChange={(text) =>
            onChange({ ...value, [key]: { pt: text.pt.split("\n"), en: text.en.split("\n") } })
          }
        />
      ))}
    </>
  );
}
