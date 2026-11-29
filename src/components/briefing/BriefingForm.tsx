"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  briefingFieldIds,
  briefingFields,
  briefingSections,
  CONTACT_REQUIRED_MESSAGE,
  emptyBriefing,
  maskPhone,
  validateBriefing,
  validateBriefingField,
  type BriefingData,
  type BriefingErrors,
  type BriefingField,
  type BriefingFieldId,
} from "@/lib/briefing";
import "./briefing.css";

const styles = {
  actions: "bf-actions",
  brand: "bf-brand",
  btn: "bf-btn",
  btnGhost: "bf-btn-ghost",
  btnPrimary: "bf-btn-primary",
  counter: "bf-counter",
  dots: "bf-dots",
  error: "bf-error",
  eyebrow: "bf-eyebrow",
  field: "bf-field",
  fieldFoot: "bf-field-foot",
  fieldset: "bf-fieldset",
  footer: "bf-footer",
  formError: "bf-form-error",
  formIntro: "bf-form-intro",
  full: "bf-full",
  grid: "bf-grid",
  hint: "bf-hint",
  hintOpen: "bf-hint-open",
  hp: "bf-hp",
  input: "bf-input",
  invalid: "bf-invalid",
  label: "bf-label",
  labelRow: "bf-label-row",
  legend: "bf-legend",
  legendNum: "bf-legend-num",
  loader: "bf-loader",
  logo: "bf-logo",
  notice: "bf-notice",
  overlay: "bf-overlay",
  overlayCard: "bf-overlay-card",
  overlayCode: "bf-overlay-code",
  overlayText: "bf-overlay-text",
  overlayTitle: "bf-overlay-title",
  panel: "bf-panel",
  panelBar: "bf-panel-bar",
  panelBody: "bf-panel-body",
  progress: "bf-progress",
  progressLabel: "bf-progress-label",
  protocol: "bf-protocol",
  root: "bf-root",
  sectionHelp: "bf-section-help",
  steps: "bf-steps",
  success: "bf-success",
  successBadge: "bf-success-badge",
  successText: "bf-success-text",
  successTitle: "bf-success-title",
  tag: "bf-tag",
  tagRequired: "bf-tag-required",
  tip: "bf-tip",
  title: "bf-title",
  topbar: "bf-topbar",
  wrap: "bf-wrap",
} as const;

const ENDPOINT = "/api/briefing";
const TIMEOUT_MS = 65_000; // acima do limite da rota /api/briefing (55 s)
const DRAFT_KEY = "b2byte-briefing-draft";

function cx(...names: Array<string | false | undefined>) {
  return names.filter(Boolean).join(" ");
}

function loadDraft(): BriefingData | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const data = emptyBriefing();
    for (const field of briefingFields) {
      const value = parsed[field.id];
      if (typeof value === "string") data[field.id] = value.slice(0, field.maxLength);
    }
    return data;
  } catch {
    return null;
  }
}

function saveDraft(data: BriefingData) {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
  } catch {
    /* armazenamento indisponível: segue sem rascunho */
  }
}

function clearDraft() {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* ignore */
  }
}

export function BriefingForm() {
  const uid = useId();
  const [data, setData] = useState<BriefingData>(emptyBriefing);
  const [errors, setErrors] = useState<BriefingErrors>({});
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [openHint, setOpenHint] = useState<BriefingFieldId | null>(null);
  // Para onde mover o foco depois que o overlay sai (o conteúdo fica inert durante o envio).
  const [pendingFocus, setPendingFocus] = useState<BriefingFieldId | "submit" | null>(null);

  const honeypotRef = useRef<HTMLInputElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const successTitleRef = useRef<HTMLHeadingElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const inputRefs = useRef<Partial<Record<BriefingFieldId, HTMLInputElement | HTMLTextAreaElement | null>>>({});
  const draftReady = useRef(false);

  // Restaura o rascunho salvo neste navegador.
  useEffect(() => {
    const draft = loadDraft();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura única do localStorage após montar
    if (draft) setData(draft);
    draftReady.current = true;
  }, []);

  // Salva o rascunho com um pequeno atraso.
  useEffect(() => {
    if (!draftReady.current || successId) return;
    const timer = window.setTimeout(() => saveDraft(data), 400);
    return () => window.clearTimeout(timer);
  }, [data, successId]);

  // Fecha a dica aberta por toque ao clicar fora.
  useEffect(() => {
    if (!openHint) return;
    const close = (event: MouseEvent) => {
      if (!(event.target as HTMLElement).closest("[data-tip]")) setOpenHint(null);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [openHint]);

  useEffect(() => {
    if (sending || !pendingFocus) return;
    if (pendingFocus === "submit") submitRef.current?.focus();
    else inputRefs.current[pendingFocus]?.focus();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- consome o pedido de foco
    setPendingFocus(null);
  }, [sending, pendingFocus]);

  useEffect(() => {
    if (successId === null) return;
    panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    successTitleRef.current?.focus({ preventScroll: true });
  }, [successId]);

  const filled = briefingFieldIds.filter((id) => data[id].trim()).length;
  const progress = successId !== null ? 100 : Math.round((filled / briefingFieldIds.length) * 100);

  function errorFor(id: BriefingFieldId, next: BriefingData): string {
    const own = validateBriefingField(id, next[id]);
    if (own) return own;
    const field = briefingFields.find((f) => f.id === id);
    if (field?.contact && !next.whatsapp.trim() && !next.email.trim()) {
      return CONTACT_REQUIRED_MESSAGE;
    }
    return "";
  }

  function handleChange(id: BriefingFieldId, raw: string) {
    const value = id === "whatsapp" ? maskPhone(raw) : raw;
    const next = { ...data, [id]: value };
    setData(next);
    // Depois do primeiro erro, revalida enquanto a pessoa digita.
    if (errors[id]) {
      setErrors((prev) => {
        const updated = { ...prev, [id]: errorFor(id, next) };
        const field = briefingFields.find((f) => f.id === id);
        if (field?.contact && !updated[id]) {
          const other: BriefingFieldId = id === "whatsapp" ? "email" : "whatsapp";
          if (updated[other] === CONTACT_REQUIRED_MESSAGE) updated[other] = "";
        }
        return updated;
      });
    }
  }

  function handleBlur(id: BriefingFieldId) {
    if (!data[id].trim()) return;
    setErrors((prev) => ({ ...prev, [id]: validateBriefingField(id, data[id]) }));
  }

  function focusField(id: BriefingFieldId) {
    inputRefs.current[id]?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setFormError("");

    const found = validateBriefing(data);
    setErrors(found);
    const firstInvalid = briefingFieldIds.find((id) => found[id]);
    if (firstInvalid) {
      setFormError("Revise os campos destacados antes de enviar.");
      focusField(firstInvalid);
      return;
    }

    setSending(true);
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, company_site: honeypotRef.current?.value ?? "" }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
        credentials: "same-origin",
      });
      let body: { ok?: unknown; id?: unknown; fields?: Record<string, string> } | null = null;
      try {
        body = await response.json();
      } catch {
        body = null;
      }

      // Sucesso só quando o servidor confirma que guardou o briefing.
      if (response.ok && body?.ok === true) {
        clearDraft();
        setSuccessId(typeof body.id === "string" ? body.id : "");
        return;
      }

      if (response.status === 422 && body?.fields) {
        const serverErrors: BriefingErrors = {};
        for (const [key, message] of Object.entries(body.fields)) {
          if ((briefingFieldIds as string[]).includes(key)) {
            serverErrors[key as BriefingFieldId] = String(message);
          }
        }
        setErrors(serverErrors);
        setFormError("Revise os campos destacados antes de enviar.");
        const first = briefingFieldIds.find((id) => serverErrors[id]);
        if (first) setPendingFocus(first);
        return;
      }

      setFormError(
        response.status === 429
          ? "Recebemos muitas tentativas em pouco tempo. Aguarde alguns minutos e tente novamente."
          : "Não foi possível enviar suas informações agora. Tente novamente em instantes."
      );
      setPendingFocus("submit");
    } catch (err) {
      setFormError(
        err instanceof DOMException && (err.name === "TimeoutError" || err.name === "AbortError")
          ? "O envio demorou mais que o esperado. Verifique sua conexão e tente novamente."
          : "Não foi possível enviar suas informações agora. Verifique sua conexão e tente novamente."
      );
      setPendingFocus("submit");
    } finally {
      setSending(false);
    }
  }

  function renderField(field: BriefingField) {
    const id = `${uid}-${field.id}`;
    const hintId = `${id}-hint`;
    const errorId = `${id}-error`;
    const countId = `${id}-count`;
    const error = errors[field.id];
    const describedBy = [hintId, errorId, field.multiline ? countId : ""].filter(Boolean).join(" ");
    const tag = field.required ? "Obrigatório" : field.contact ? "WhatsApp ou e-mail" : "Opcional";

    const common = {
      id,
      name: field.id,
      value: data[field.id],
      maxLength: field.maxLength,
      placeholder: field.placeholder,
      autoComplete: field.autoComplete,
      "aria-describedby": describedBy,
      "aria-invalid": error ? true : undefined,
      "aria-required": field.required ? true : undefined,
      className: styles.input,
      onBlur: () => handleBlur(field.id),
    };

    return (
      <div
        key={field.id}
        className={cx(
          styles.field,
          field.full && styles.full,
          error && styles.invalid,
          openHint === field.id && styles.hintOpen
        )}
      >
        <div className={styles.labelRow}>
          <label htmlFor={id} className={styles.label}>
            {field.label}
          </label>
          <span
            className={styles.tip}
            aria-hidden="true"
            data-tip
            onClick={() => setOpenHint((current) => (current === field.id ? null : field.id))}
          >
            i
          </span>
          <span className={cx(styles.tag, field.required && styles.tagRequired)}>{tag}</span>
        </div>
        <p className={styles.hint} id={hintId}>
          {field.hint}
        </p>
        {field.multiline ? (
          <textarea
            {...common}
            ref={(el) => {
              inputRefs.current[field.id] = el;
            }}
            onChange={(e) => handleChange(field.id, e.target.value)}
          />
        ) : (
          <input
            {...common}
            ref={(el) => {
              inputRefs.current[field.id] = el;
            }}
            type={field.type ?? "text"}
            inputMode={field.inputMode}
            spellCheck={field.id === "instagram" ? false : undefined}
            onChange={(e) => handleChange(field.id, e.target.value)}
          />
        )}
        <div className={styles.fieldFoot}>
          <p className={styles.error} id={errorId}>
            {error}
          </p>
          {field.multiline && (
            <span className={styles.counter} id={countId}>
              {data[field.id].length}/{field.maxLength}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <div className={styles.wrap} inert={sending}>
        <header className={styles.topbar}>
          <Link href="/" className={styles.brand} aria-label="B2byte, ir para o site">
            <Image
              src="/images/logo-wordmark.svg"
              alt="B2byte"
              width={343}
              height={110}
              className={styles.logo}
              preload
            />
          </Link>
        </header>

        <main id="main-content">
          <h1 className={styles.title}>
            Vamos entender o que <em>seu negócio</em> precisa.
          </h1>

          <section ref={panelRef} className={styles.panel} aria-label="Formulário de briefing">
            <div className={styles.panelBar} aria-hidden="true">
              <span className={styles.dots}>
                <i />
                <i />
                <i />
              </span>
              <span>B2byte / Digital workspace</span>
              <span className={styles.progressLabel}>
                {successId !== null ? "Enviado" : `${progress}% preenchido`}
              </span>
            </div>
            <div
              className={styles.progress}
              role="progressbar"
              aria-label="Progresso do preenchimento"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <span style={{ width: `${progress}%` }} />
            </div>

            <div className={styles.panelBody}>
              {successId === null ? (
                <form onSubmit={handleSubmit} noValidate aria-busy={sending}>
                  <p className={styles.formIntro}>
                    Os campos marcados como{" "}
                    <span className={cx(styles.tag, styles.tagRequired)}>Obrigatório</span> são
                    necessários para enviar. Os demais podem ficar em branco.
                  </p>

                  {briefingSections.map((section) => (
                    <fieldset key={section.id} className={styles.fieldset}>
                      <legend className={styles.legend}>
                        <span className={styles.legendNum}>{section.number} /</span> {section.title}
                      </legend>
                      <p className={styles.sectionHelp}>{section.help}</p>
                      <div className={styles.grid}>{section.fields.map(renderField)}</div>
                    </fieldset>
                  ))}

                  {/* Honeypot anti-spam: pessoas não veem nem alcançam pelo teclado */}
                  <div className={styles.hp} aria-hidden="true">
                    <label htmlFor={`${uid}-company_site`}>Não preencha este campo</label>
                    <input
                      ref={honeypotRef}
                      id={`${uid}-company_site`}
                      name="company_site"
                      tabIndex={-1}
                      autoComplete="off"
                      defaultValue=""
                    />
                  </div>

                  <div className={styles.actions}>
                    <p className={styles.notice}>
                      Suas informações serão usadas apenas para entender sua necessidade e retornar o
                      contato sobre o projeto.
                    </p>
                    <button
                      ref={submitRef}
                      type="submit"
                      className={cx(styles.btn, styles.btnPrimary)}
                      disabled={sending}
                    >
                      Enviar briefing <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                  <div role="alert" aria-live="assertive">
                    {formError && <p className={styles.formError}>{formError}</p>}
                  </div>
                </form>
              ) : (
                <section className={styles.success} aria-labelledby={`${uid}-success`}>
                  <div className={styles.successBadge} aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#C7C1FF"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12.5 10 17.5 19 7" />
                    </svg>
                  </div>
                  <span className={styles.eyebrow}>Briefing recebido</span>
                  <h2
                    id={`${uid}-success`}
                    ref={successTitleRef}
                    tabIndex={-1}
                    className={styles.successTitle}
                  >
                    Recebemos suas informações!
                  </h2>
                  <p className={styles.successText}>
                    Seu briefing já está com a nossa equipe. Vamos analisar os detalhes e entrar em
                    contato com você em breve.
                  </p>
                  {successId && (
                    <p className={styles.protocol}>
                      Protocolo <strong>{successId}</strong>
                    </p>
                  )}
                  <ol className={styles.steps}>
                    <li>
                      <b>01</b>
                      <span>Análise</span>Nossa equipe estuda o seu cenário.
                    </li>
                    <li>
                      <b>02</b>
                      <span>Contato</span>Falamos com você para alinhar detalhes.
                    </li>
                    <li>
                      <b>03</b>
                      <span>Proposta</span>Você recebe o caminho ideal para o projeto.
                    </li>
                  </ol>
                  <Link href="/" className={cx(styles.btn, styles.btnGhost)}>
                    Conhecer a B2byte <span aria-hidden="true">↗</span>
                  </Link>
                </section>
              )}
            </div>
          </section>
        </main>

        <footer className={styles.footer}>
          <span>© B2byte Software Engineering</span>
          <span>Engenharia de software sob medida · Brasília, Brasil</span>
        </footer>
      </div>

      {sending && (
        <div className={styles.overlay} role="status" aria-live="polite">
          <div className={styles.overlayCard}>
            <div className={styles.loader} aria-hidden="true" />
            <strong className={styles.overlayTitle}>Enviando suas informações</strong>
            <p className={styles.overlayText}>
              Estamos encaminhando seu briefing para nossa equipe. Isso pode levar alguns segundos.
            </p>
            <span className={styles.overlayCode} aria-hidden="true">
              B2byte / secure transfer
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
