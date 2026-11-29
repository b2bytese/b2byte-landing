/**
 * Briefing de projeto (/briefing).
 *
 * Este módulo só conhece os campos do formulário, máscaras e validação.
 * O prompt gerado a partir do briefing é montado exclusivamente no backend
 * (repositório b2bytese/b2byte-briefing) e nunca chega ao navegador.
 */

export type BriefingFieldId =
  | "name"
  | "segment"
  | "description"
  | "location"
  | "audience"
  | "offer"
  | "differentials"
  | "whatsapp"
  | "email"
  | "instagram"
  | "style";

export type BriefingData = Record<BriefingFieldId, string>;

export interface BriefingField {
  id: BriefingFieldId;
  label: string;
  hint: string;
  placeholder: string;
  required?: boolean;
  /** Campo de contato: basta preencher um deles. */
  contact?: boolean;
  minLength?: number;
  maxLength: number;
  multiline?: boolean;
  full?: boolean;
  type?: "text" | "tel" | "email";
  inputMode?: "text" | "numeric" | "email";
  autoComplete?: string;
}

export interface BriefingSection {
  id: string;
  number: string;
  title: string;
  help: string;
  fields: BriefingField[];
}

export const briefingSections: BriefingSection[] = [
  {
    id: "empresa",
    number: "01",
    title: "Sobre sua empresa",
    help: "O básico para entendermos quem você é.",
    fields: [
      {
        id: "name",
        label: "Nome comercial",
        hint: "É o nome pelo qual seus clientes conhecem sua empresa. Exemplo: Padaria Pão Quentinho.",
        placeholder: "Ex.: Padaria Pão Quentinho",
        required: true,
        minLength: 2,
        maxLength: 100,
        autoComplete: "organization",
      },
      {
        id: "segment",
        label: "Segmento do negócio",
        hint: "É a área em que sua empresa atua. Exemplo: alimentação, beleza, saúde, oficina, roupas ou serviços.",
        placeholder: "Ex.: Padaria e confeitaria",
        required: true,
        minLength: 2,
        maxLength: 100,
      },
      {
        id: "description",
        label: "O que sua empresa faz?",
        hint: "Explique com palavras simples o que você vende ou oferece, como funciona o negócio e o que o cliente encontra nele. Não precisa ser um texto perfeito.",
        placeholder: "Conte brevemente sobre sua empresa e o que oferece...",
        required: true,
        minLength: 10,
        maxLength: 1200,
        multiline: true,
        full: true,
      },
      {
        id: "location",
        label: "Cidade e região",
        hint: "Informe a cidade e, se for importante, o bairro ou a região onde atende. Exemplo: Planaltina, Distrito Federal.",
        placeholder: "Ex.: Planaltina, DF",
        required: true,
        minLength: 2,
        maxLength: 150,
        autoComplete: "address-level2",
      },
      {
        id: "audience",
        label: "Quem são seus clientes?",
        hint: "Descreva quem costuma comprar de você ou quem gostaria de atrair. Exemplo: famílias, jovens, empresas ou moradores da região.",
        placeholder: "Ex.: Famílias e moradores da região",
        required: true,
        minLength: 2,
        maxLength: 250,
      },
    ],
  },
  {
    id: "oferta",
    number: "02",
    title: "Produtos e diferenciais",
    help: "O que você quer destacar. Se não souber agora, pode pular.",
    fields: [
      {
        id: "offer",
        label: "Principais produtos ou serviços",
        hint: "Liste os produtos ou serviços mais importantes que gostaria de destacar no site.",
        placeholder: "Ex.: pães artesanais, bolos por encomenda e cafés...",
        maxLength: 1000,
        multiline: true,
        full: true,
      },
      {
        id: "differentials",
        label: "O que diferencia sua empresa?",
        hint: "Conte por que alguém escolheria sua empresa: atendimento, qualidade, experiência, rapidez, preço ou outro diferencial.",
        placeholder: "Ex.: produção artesanal, entrega rápida e atendimento personalizado...",
        maxLength: 700,
        multiline: true,
        full: true,
      },
    ],
  },
  {
    id: "contato",
    number: "03",
    title: "Contato e identidade",
    help: "Informe pelo menos um contato (WhatsApp ou e-mail) para podermos retornar.",
    fields: [
      {
        id: "whatsapp",
        label: "WhatsApp para contato",
        hint: "Número com DDD. Exemplo: (61) 99999-9999. Ele também pode virar um botão de contato no seu site.",
        placeholder: "(61) 99999-9999",
        contact: true,
        maxLength: 15,
        type: "tel",
        inputMode: "numeric",
        autoComplete: "tel-national",
      },
      {
        id: "email",
        label: "E-mail para contato",
        hint: "Usaremos este e-mail apenas para falar sobre o seu projeto.",
        placeholder: "voce@suaempresa.com.br",
        contact: true,
        maxLength: 160,
        type: "email",
        inputMode: "email",
        autoComplete: "email",
      },
      {
        id: "instagram",
        label: "Instagram ou site atual",
        hint: "Cole o link ou o @ do Instagram, Facebook ou site atual. Isso nos ajuda a conhecer a identidade da empresa.",
        placeholder: "@suaempresa ou https://...",
        maxLength: 250,
        autoComplete: "url",
      },
      {
        id: "style",
        label: "Como imagina o visual do site?",
        hint: "Algumas palavras que combinem com sua marca: moderno, elegante, simples, acolhedor, sofisticado ou divertido. A equipe ajuda a definir o resto.",
        placeholder: "Ex.: moderno, elegante e acolhedor",
        maxLength: 250,
      },
    ],
  },
];

export const briefingFields: BriefingField[] = briefingSections.flatMap(
  (section) => section.fields
);

export const briefingFieldIds = briefingFields.map((f) => f.id);

export function emptyBriefing(): BriefingData {
  return Object.fromEntries(briefingFieldIds.map((id) => [id, ""])) as BriefingData;
}

/* ------------------------------------------------------------------ */
/* Máscaras                                                            */
/* ------------------------------------------------------------------ */

export const onlyDigits = (value: string) => value.replace(/\D/g, "");

/** (61) 9999-9999 ou (61) 99999-9999. Remove um +55 colado. */
export function maskPhone(value: string): string {
  let d = onlyDigits(value);
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  d = d.slice(0, 11);
  if (d.length === 0) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/* ------------------------------------------------------------------ */
/* Validação (usada no navegador e na rota /api/briefing)              */
/* ------------------------------------------------------------------ */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HANDLE_RE = /^@?[A-Za-z0-9._]{2,30}$/;
const URL_RE = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i;

export const CONTACT_REQUIRED_MESSAGE =
  "Informe um WhatsApp ou um e-mail para podermos retornar.";

const fieldById = new Map(briefingFields.map((f) => [f.id, f]));

export function validateBriefingField(id: BriefingFieldId, raw: string): string {
  const field = fieldById.get(id);
  if (!field) return "";
  const value = raw.trim();
  const length = [...value].length;

  if (field.required && !value) return "Preencha este campo.";
  if (value && field.minLength && length < field.minLength) {
    return `Escreva pelo menos ${field.minLength} caracteres.`;
  }
  if (length > field.maxLength) return `Use no máximo ${field.maxLength} caracteres.`;

  if (id === "whatsapp" && value) {
    const n = onlyDigits(value).length;
    if (n < 10 || n > 11) return "Informe o número com DDD, por exemplo (61) 99999-9999.";
  }
  if (id === "email" && value && !EMAIL_RE.test(value)) {
    return "Informe um e-mail válido, por exemplo voce@empresa.com.br.";
  }
  if (id === "instagram" && value && !HANDLE_RE.test(value) && !URL_RE.test(value)) {
    return "Informe um @ ou um link válido.";
  }
  return "";
}

export type BriefingErrors = Partial<Record<BriefingFieldId, string>>;

export function validateBriefing(data: BriefingData): BriefingErrors {
  const errors: BriefingErrors = {};
  for (const id of briefingFieldIds) {
    const message = validateBriefingField(id, data[id] ?? "");
    if (message) errors[id] = message;
  }
  if (!data.whatsapp?.trim() && !data.email?.trim()) {
    errors.whatsapp ??= CONTACT_REQUIRED_MESSAGE;
    errors.email ??= CONTACT_REQUIRED_MESSAGE;
  }
  return errors;
}

/**
 * Lê um corpo desconhecido e devolve apenas os campos conhecidos como texto.
 * Retorna null se o formato não for um objeto com strings.
 */
export function parseBriefingPayload(
  body: unknown
): { data: BriefingData; honeypot: string } | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const record = body as Record<string, unknown>;
  const allowed = new Set<string>([...briefingFieldIds, "company_site"]);
  for (const key of Object.keys(record)) {
    if (!allowed.has(key)) return null;
  }
  const data = emptyBriefing();
  for (const id of briefingFieldIds) {
    const value = record[id];
    if (value === undefined || value === null) continue;
    if (typeof value !== "string") return null;
    data[id] = value.trim();
  }
  const honeypot = record.company_site;
  if (honeypot !== undefined && typeof honeypot !== "string") return null;
  return { data, honeypot: (honeypot ?? "").trim() };
}
