# B2byte `/link` & Contact Hub Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar o Design System de contato direto da B2byte na rota dedicada `/link` e substituir o formulário em `ContactSection.tsx` pelo mesmo `ContactHub` (WhatsApp direto para José Henrique, Bruno César e Pedro Henrique + Instagram oficial), mantendo `ContactForm.tsx` e `/api/contact` preservados fora de cena.

**Architecture:** Os dados de contato e sanitizadores de URL (`src/lib/contact-links.ts`, `src/data/contact-links.ts`) formam uma fonte única de verdade consumida por componentes reutilizáveis em `src/components/contact/` (`MemberLinkCard`, `ChannelLinkCard`, `CopyLinkButton`, `ContactHub`). Esses componentes alimentam tanto a nova rota mobile-first `src/app/link/page.tsx` quanto a seção `#contato` em `src/components/sections/ContactSection.tsx`, usando exclusivamente os tokens de `src/app/globals.css`.

**Tech Stack:** Next.js 16.4.6 (App Router, `cacheComponents: true`), React 19.3.0, Tailwind CSS 4.3.3, TypeScript 5 (`strict: true`), Lucide React, Vitest 5 + `@testing-library/react` + `jsdom`.

**Spec:** `docs/superpowers/specs/2026-12-03-link-contact-hub-design.md`

## Global Constraints

- Next.js `16.4.6` com `cacheComponents: true` e `partialPrefetching: true`: usar `<Image preload />` (nunca `priority`) e manter `sitemap.ts` e `/link` 100% compatíveis com pré-renderização estática.
- Tailwind CSS `4.3.3`: reutilizar exclusivamente tokens de `@theme` em `src/app/globals.css` (`#0B0F1A`, `#121726`, `#1E1B4B`, `#5046E5`, `#8B7CF6`, `#C7C1FF`, `#F5F7FF`, `#A9B0C5`, `#34394F`, `#4ADE80`); nenhuma regra global fora de `@layer base`.
- Preservar `src/components/sections/ContactForm.tsx`, `src/app/api/contact/route.ts` e todos os testes existentes (`ContactForm.test.tsx`, `site-seo-security.test.ts`, `globals.test.ts`, `a11y-sections.test.tsx`, `Navbar.test.tsx`).
- Não alterar `DEFAULT_SITE_URL` (`"https://b2byte.com.br"`) em `src/config/site.ts`; todas as entradas de `siteConfig.nav` e `siteConfig.footer` não podem começar com `#`.
- Toda UI, labels acessíveis e metadados em português do Brasil (`pt-BR`).
- Todo código novo segue TDD estrito (RED → GREEN → REFACTOR) e a verificação final exige `npm test`, `npx tsc --noEmit`, `npm run lint` e `npm run build` verdes.

## Review Focus

1. Número de WhatsApp com máscara/espaços/símbolos (`"+55 (61) 99999-8888"`) deve ser normalizado para `https://wa.me/5561999998888?text=...` com codificação correta de acentos em `pt-BR`; número vazio, muito curto (`"12345"`) ou não-numérico deve retornar `null` sem gerar link quebrado (coberto na Task 1).
2. `resolveInstagramUrl` recebendo esquema malicioso (`"javascript:alert(1)"`), domínio arbitrário (`"https://evil.com/b2byte"`) ou espaços vazios deve retornar `null`, enquanto `"@b2byte"`, `"b2byte"` e `"https://www.instagram.com/b2byte/"` devem normalizar para `"https://www.instagram.com/b2byte/"` (coberto na Task 1).
3. `MemberLinkCard` quando recebe `href={null}` (telefone ainda não preenchido no ambiente) não pode renderizar `<a href="">` nem lançar erro — deve renderizar bloco desabilitado com `aria-disabled="true"` e rótulo `"Em breve"` (coberto na Task 2).
4. `CopyLinkButton` quando `navigator.clipboard` está indisponível ou rejeita a promise não pode gerar `UnhandledPromiseRejection` — deve manter estado estável e degradar graciosamente (coberto na Task 2).
5. `npm run build` com `cacheComponents: true` deve pré-renderizar `/`, `/link`, `/politica-de-privacidade` e `/sitemap.xml` sem erros dinâmicos, mantendo `sitemap()` determinístico entre chamadas (coberto nas Tasks 3 e 4).

---

### Task 1: Sanitizadores de URL (`WhatsApp` e `Instagram`), dados da equipe e configuração institucional

**Files:**
- Create: `src/lib/contact-links.ts`
- Create: `src/data/contact-links.ts`
- Modify: `src/config/site.ts`
- Modify: `.env.example`
- Test: `src/lib/__tests__/contact-links.test.ts`

**Interfaces:**
- Consumes: `siteConfig` de `src/config/site.ts`
- Produces:
  - `buildWhatsAppUrl(phone?: string | null, message?: string): string | null` em `src/lib/contact-links.ts`
  - `resolveInstagramUrl(raw?: string | null): string | null` em `src/lib/contact-links.ts`
  - `formatInstagramHandle(raw?: string | null): string` em `src/lib/contact-links.ts`
  - `TeamMemberLink` interface, `ChannelLink` interface, `TEAM_MEMBERS: readonly TeamMemberLink[]`, `getTeamMembers(): TeamMemberLink[]`, `getInstagramChannel(): ChannelLink` em `src/data/contact-links.ts`
  - `siteConfig.social.instagram` preenchido e `{ label: "Links", href: "/link" }` em `siteConfig.footer.links`

- [ ] **Step 1: Write the failing tests in `src/lib/__tests__/contact-links.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import {
  buildWhatsAppUrl,
  resolveInstagramUrl,
  formatInstagramHandle,
} from "@/lib/contact-links";
import { getTeamMembers, getInstagramChannel } from "@/data/contact-links";

describe("buildWhatsAppUrl", () => {
  it("normaliza telefone com máscara e codifica mensagem em pt-BR", () => {
    expect(
      buildWhatsAppUrl("+55 (61) 99999-8888", "Olá José! Vim pelo site.")
    ).toBe(
      "https://wa.me/5561999998888?text=Ol%C3%A1%20Jos%C3%A9!%20Vim%20pelo%20site."
    );
  });

  it("omite parâmetro text quando mensagem é vazia ou só espaços", () => {
    expect(buildWhatsAppUrl("5561999998888", "   ")).toBe(
      "https://wa.me/5561999998888"
    );
  });

  it("retorna null para telefone vazio, inválido ou curto demais", () => {
    expect(buildWhatsAppUrl("")).toBeNull();
    expect(buildWhatsAppUrl(null)).toBeNull();
    expect(buildWhatsAppUrl("12345")).toBeNull();
    expect(buildWhatsAppUrl("sem-digitos")).toBeNull();
  });
});

describe("resolveInstagramUrl e formatInstagramHandle", () => {
  it("normaliza @handle, handle puro e URL completa do Instagram", () => {
    expect(resolveInstagramUrl("@b2byte")).toBe(
      "https://www.instagram.com/b2byte/"
    );
    expect(resolveInstagramUrl("b2byte")).toBe(
      "https://www.instagram.com/b2byte/"
    );
    expect(resolveInstagramUrl("https://instagram.com/b2byte/")).toBe(
      "https://www.instagram.com/b2byte/"
    );
    expect(formatInstagramHandle("https://www.instagram.com/b2byte/")).toBe(
      "@b2byte"
    );
  });

  it("rejeita esquemas maliciosos, domínios externos e entradas vazias", () => {
    expect(resolveInstagramUrl("javascript:alert(1)")).toBeNull();
    expect(resolveInstagramUrl("https://evil.com/b2byte")).toBeNull();
    expect(resolveInstagramUrl("   ")).toBeNull();
  });
});

describe("contact-links data", () => {
  it("expõe os 3 integrantes esperados na ordem correta e o canal Instagram", () => {
    const members = getTeamMembers();
    expect(members.map((m) => m.name)).toEqual([
      "José Henrique",
      "Bruno César",
      "Pedro Henrique",
    ]);
    expect(members.map((m) => m.initials)).toEqual(["JH", "BC", "PH"]);

    const ig = getInstagramChannel();
    expect(ig.label).toBe("Instagram");
    expect(ig.href).toMatch(/^https:\/\/www\.instagram\.com\//);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/__tests__/contact-links.test.ts`
Expected: FAIL com erro de módulo não encontrado (`@/lib/contact-links`).

- [ ] **Step 3: Implement `src/lib/contact-links.ts`, `src/data/contact-links.ts`, and update `src/config/site.ts` and `.env.example`**

- Em `src/lib/contact-links.ts`, implementar:
  - `buildWhatsAppUrl(phone?: string | null, message?: string): string | null` removendo `\D`, validando `10 <= digits.length <= 15`, e anexando `?text=${encodeURIComponent(trimmed)}` quando houver mensagem não vazia.
  - `resolveInstagramUrl(raw?: string | null): string | null` aceitando handles válidos (`/^[a-zA-Z0-9._]{1,30}$/` com `@` opcional) ou URLs `https:` cujo `hostname` seja `instagram.com` ou `www.instagram.com` e primeiro segmento de pathname seja um handle válido.
  - `formatInstagramHandle(raw?: string | null): string` extraindo `@<handle>` a partir da URL resolvida ou retornando `"@b2byte"`.
- Em `src/data/contact-links.ts`, exportar `TeamMemberLink`, `ChannelLink`, `getTeamMembers()` (José Henrique `JH`, Bruno César `BC`, Pedro Henrique `PH` com `role: "Sócio • B2byte Software Engineering"`, telefones de `NEXT_PUBLIC_WPP_JOSE`, `NEXT_PUBLIC_WPP_BRUNO`, `NEXT_PUBLIC_WPP_PEDRO` e mensagem pré-preenchida em `pt-BR`) e `getInstagramChannel()` usando `NEXT_PUBLIC_INSTAGRAM_URL ?? NEXT_PUBLIC_INSTAGRAM_HANDLE ?? "b2byte"`.
- Em `src/config/site.ts`, atualizar `social.instagram` com `resolveInstagramUrl(process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE ?? "b2byte")` e incluir `{ label: "Links", href: "/link" }` em `footer.links`.
- Em `.env.example`, documentar `NEXT_PUBLIC_WPP_JOSE`, `NEXT_PUBLIC_WPP_BRUNO`, `NEXT_PUBLIC_WPP_PEDRO` e `NEXT_PUBLIC_INSTAGRAM_HANDLE`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/lib/__tests__/contact-links.test.ts src/config/__tests__/site-seo-security.test.ts`
Expected: PASS (todos os testes de ambos os arquivos verdes).

- [ ] **Step 5: Commit**

```bash
git add src/lib/contact-links.ts src/data/contact-links.ts src/config/site.ts .env.example src/lib/__tests__/contact-links.test.ts
git commit -m "feat(contact): adicionar sanitizadores de links e dados do time"
```

---

### Task 2: Componentes do Design System de Contato (`MemberLinkCard`, `ChannelLinkCard`, `CopyLinkButton`, `ContactHub`) + Asset 3D

**Files:**
- Create: `public/images/logo-avatar-3d.png` (copiado do asset aprovado `b2byte-avatar-3d.png`)
- Create: `src/components/contact/MemberLinkCard.tsx`
- Create: `src/components/contact/ChannelLinkCard.tsx`
- Create: `src/components/contact/CopyLinkButton.tsx`
- Create: `src/components/contact/ContactHub.tsx`
- Test: `src/components/contact/__tests__/ContactHub.test.tsx`

**Interfaces:**
- Consumes: `TeamMemberLink`, `ChannelLink`, `getTeamMembers`, `getInstagramChannel` de `src/data/contact-links.ts`; `buttonVariants` de `src/components/ui/Button.tsx`; `cn` de `src/lib/utils.ts`
- Produces:
  - `MemberLinkCard({ member, actionLabel }: { member: TeamMemberLink; actionLabel?: string })`
  - `ChannelLinkCard({ channel, variant }: { channel: ChannelLink; variant?: "featured" | "default" })`
  - `CopyLinkButton({ url, label, className }: { url: string; label?: string; className?: string })`
  - `ContactHub({ members, instagram, showWebsiteLink, actionLabel }: { members?: TeamMemberLink[]; instagram?: ChannelLink; showWebsiteLink?: boolean; actionLabel?: string })`

- [ ] **Step 1: Copy approved 3D avatar asset to `public/images/logo-avatar-3d.png` and write the failing tests in `src/components/contact/__tests__/ContactHub.test.tsx`**

```tsx
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemberLinkCard } from "@/components/contact/MemberLinkCard";
import { CopyLinkButton } from "@/components/contact/CopyLinkButton";
import { ContactHub } from "@/components/contact/ContactHub";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("MemberLinkCard", () => {
  it("renderiza link externo seguro quando href existe", () => {
    render(
      <MemberLinkCard
        member={{
          id: "jose",
          name: "José Henrique",
          initials: "JH",
          role: "Sócio • B2byte Software Engineering",
          href: "https://wa.me/5561999998888",
        }}
      />
    );

    const link = screen.getByRole("link", { name: /José Henrique/i });
    expect(link.getAttribute("href")).toBe("https://wa.me/5561999998888");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
    expect(link.getAttribute("rel")).toContain("noreferrer");
  });

  it("renderiza estado desabilitado sem link quebrado quando href é null", () => {
    render(
      <MemberLinkCard
        member={{
          id: "bruno",
          name: "Bruno César",
          initials: "BC",
          role: "Sócio • B2byte Software Engineering",
          href: null,
        }}
      />
    );

    expect(screen.queryByRole("link", { name: /Bruno César/i })).toBeNull();
    const disabledCard = screen.getByText("Bruno César").closest("[aria-disabled='true']");
    expect(disabledCard).not.toBeNull();
    expect(screen.getByText(/Em breve/i)).toBeTruthy();
  });
});

describe("CopyLinkButton", () => {
  it("copia URL e anuncia confirmação via aria-live", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<CopyLinkButton url="https://b2byte.com.br/link" />);
    fireEvent.click(screen.getByRole("button", { name: /Copiar link/i }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith("https://b2byte.com.br/link");
      expect(screen.getByText(/Link copiado/i)).toBeTruthy();
    });
  });

  it("não lança erro quando clipboard rejeita", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<CopyLinkButton url="https://b2byte.com.br/link" />);
    fireEvent.click(screen.getByRole("button", { name: /Copiar link/i }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });
    expect(screen.queryByText(/Link copiado/i)).toBeNull();
  });
});

describe("ContactHub", () => {
  it("renderiza listas semânticas dos 3 integrantes e do Instagram, controlando Site Oficial via showWebsiteLink", () => {
    const { rerender } = render(<ContactHub showWebsiteLink={false} />);

    const teamList = screen.getByRole("list", { name: /WhatsApp/i });
    expect(teamList.querySelectorAll("li")).toHaveLength(3);
    expect(screen.getByText("José Henrique")).toBeTruthy();
    expect(screen.getByText("Bruno César")).toBeTruthy();
    expect(screen.getByText("Pedro Henrique")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Instagram/i })).toBeTruthy();
    expect(screen.queryByRole("link", { name: /Site Oficial/i })).toBeNull();

    rerender(<ContactHub showWebsiteLink />);
    expect(screen.getByRole("link", { name: /Site Oficial/i }).getAttribute("href")).toBe("/");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/contact/__tests__/ContactHub.test.tsx`
Expected: FAIL com erro de módulos não encontrados (`@/components/contact/...`).

- [ ] **Step 3: Implement `MemberLinkCard.tsx`, `ChannelLinkCard.tsx`, `CopyLinkButton.tsx`, and `ContactHub.tsx`**

Seguir exatamente o visual aprovado em `design-system-link.html` usando classes Tailwind v4 + tokens de `globals.css`:
- `MemberLinkCard`: gradiente radial `#1E1B4B → #121726`, borda `var(--color-border)` com hover `var(--color-accent)` e `-translate-y-0.5`, monograma `44×44` com dot `#4ADE80`, pill de ação `WhatsApp`/`Conversar` com ícone `MessageCircle` (`lucide-react`) em `var(--color-success)` que transita para `bg-[var(--color-primary)] text-white` no hover. Se `member.href` for `null`, renderizar `div` com `aria-disabled="true"` e badge `"Em breve"`.
- `ChannelLinkCard`: variante `featured` (Instagram com borda `#8B7CF6/48` e aura Electric Indigo) e `default` (Site Oficial em `bg-[var(--color-surface)]`). Usa `next/link` quando `href.startsWith("/")` e `<a>` com `target="_blank" rel="noopener noreferrer"` para links externos.
- `CopyLinkButton`: componente `"use client"` usando `buttonVariants({ variant: "ghost", size: "sm" })`, ícones `Copy`/`Check` e feedback via `aria-live="polite"`; encapsular `navigator.clipboard?.writeText(url)` em `try/catch`.
- `ContactHub`: exibe os dois blocos com eyebrows mono (`● 01 / Fale com o time` e `● 02 / Canais oficiais`), listas `<ul>` acessíveis com `aria-label`, e renderiza o card `Site Oficial` (`href: "/"`) somente quando `showWebsiteLink` for `true`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/components/contact/__tests__/ContactHub.test.tsx`
Expected: PASS (todos os testes verdes).

- [ ] **Step 5: Commit**

```bash
git add public/images/logo-avatar-3d.png src/components/contact/
git commit -m "feat(ui): criar componentes do design system ContactHub"
```

---

### Task 3: Página dedicada `/link` (`src/app/link/page.tsx`) e atualização do `sitemap.ts`

**Files:**
- Create: `src/app/link/page.tsx`
- Modify: `src/app/sitemap.ts`
- Test: `src/app/link/__tests__/page.test.tsx`

**Interfaces:**
- Consumes: `ContactHub` de `src/components/contact/ContactHub.tsx`, `AsciiBackground` de `src/components/graphics/AsciiBackground.tsx`, `Badge` de `src/components/ui/Badge.tsx`, `siteConfig` de `src/config/site.ts`
- Produces:
  - Rota estática `/link` (`default export LinkPage`, `export const metadata: Metadata`)
  - Entrada `${siteConfig.url}/link` no `sitemap()` de `src/app/sitemap.ts`

- [ ] **Step 1: Write the failing test in `src/app/link/__tests__/page.test.tsx`**

```tsx
import { createElement } from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import LinkPage, { metadata } from "@/app/link/page";
import sitemap from "@/app/sitemap";
import { siteConfig } from "@/config/site";

describe("LinkPage (/link)", () => {
  it("renderiza main#main-content, branding B2byte, os 3 integrantes, Instagram e retorno ao site", () => {
    const { container } = render(createElement(LinkPage));
    const main = container.querySelector("main");

    expect(main?.id).toBe("main-content");
    expect(screen.getByRole("heading", { level: 1, name: /B2byte/i })).toBeTruthy();
    expect(screen.getByText("José Henrique")).toBeTruthy();
    expect(screen.getByText("Bruno César")).toBeTruthy();
    expect(screen.getByText("Pedro Henrique")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Instagram/i })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Site Oficial/i }).getAttribute("href")).toBe("/");
  });

  it("expõe metadata completa com canonical '/link', OpenGraph e Twitter", () => {
    expect(metadata.alternates?.canonical).toBe("/link");
    const og = metadata.openGraph as Record<string, unknown> | undefined;
    expect(og?.url).toBe("/link");
    expect(og?.siteName).toBe(siteConfig.name);
    expect(og?.images).toBeDefined();
    expect(metadata.twitter).toBeDefined();
  });

  it("inclui /link no sitemap com lastModified determinístico", () => {
    const entries = sitemap();
    const linkEntry = entries.find((entry) => entry.url === `${siteConfig.url}/link`);
    expect(linkEntry).toBeDefined();
    expect(linkEntry?.lastModified).toEqual(entries[0].lastModified);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/app/link/__tests__/page.test.tsx`
Expected: FAIL com erro de módulo não encontrado (`@/app/link/page`).

- [ ] **Step 3: Implement `src/app/link/page.tsx` and update `src/app/sitemap.ts`**

- Em `src/app/link/page.tsx`:
  - Exportar `metadata: Metadata` seguindo o mesmo padrão de `src/app/politica-de-privacidade/page.tsx` (`title: "Links & Contato"`, `canonical: "/link"`, `openGraph` com `/opengraph-image`, `twitter` com `/twitter-image`).
  - Renderizar `<main id="main-content">` centralizado mobile-first (`max-w-[500px]`), frame radial `#1E1B4B → #0B0F1A` com `<AsciiBackground opacity={0.12} />`, avatar 3D `/images/logo-avatar-3d.png` via `<Image preload width={82} height={82} ... />`, `<Badge withDot>Engineering Meets Design</Badge>`, `<h1>B2byte</h1>`, bio, localização, `<ContactHub showWebsiteLink actionLabel="Conversar" />`, e rodapé com `B2BYTE / LINK HUB` e link `Ir para o site ↗`.
- Em `src/app/sitemap.ts`: adicionar `{ url: `${siteConfig.url}/link`, lastModified: LAST_MODIFIED, changeFrequency: "monthly", priority: 0.8 }`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/app/link/__tests__/page.test.tsx src/config/__tests__/site-seo-security.test.ts`
Expected: PASS (todos os testes verdes).

- [ ] **Step 5: Commit**

```bash
git add src/app/link/page.tsx src/app/link/__tests__/page.test.tsx src/app/sitemap.ts
git commit -m "feat(link): criar página dedicada /link e registrar no sitemap"
```

---

### Task 4: Integrar `ContactHub` em `ContactSection.tsx` e executar verificação completa

**Files:**
- Modify: `src/components/sections/ContactSection.tsx`
- Test: `src/components/sections/__tests__/ContactSection.test.tsx`

**Interfaces:**
- Consumes: `ContactHub` de `src/components/contact/ContactHub.tsx`, `CopyLinkButton` de `src/components/contact/CopyLinkButton.tsx`, `AsciiBackground` de `src/components/graphics/AsciiBackground.tsx`, `buttonVariants` de `src/components/ui/Button.tsx`, `siteConfig` de `src/config/site.ts`
- Produces: `ContactSection` renderizando o `ContactHub` no lugar de `ContactForm` em `#contato` (mantendo `ContactForm.tsx` e `/api/contact` intactos no repositório)

- [ ] **Step 1: Write the failing test in `src/components/sections/__tests__/ContactSection.test.tsx`**

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ContactSection } from "@/components/sections/ContactSection";

describe("ContactSection", () => {
  it("renderiza o hub de contato direto no lugar do formulário e mantém link para /link", () => {
    render(<ContactSection />);

    expect(
      screen.getByRole("heading", { name: /Seu próximo passo começa aqui\./i })
    ).toBeTruthy();
    expect(screen.queryByRole("form")).toBeNull();
    expect(screen.getByText("José Henrique")).toBeTruthy();
    expect(screen.getByText("Bruno César")).toBeTruthy();
    expect(screen.getByText("Pedro Henrique")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Instagram/i })).toBeTruthy();
    expect(
      screen.getByRole("link", { name: /Abrir página \/link/i }).getAttribute("href")
    ).toBe("/link");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/sections/__tests__/ContactSection.test.tsx`
Expected: FAIL porque `ContactSection` ainda renderiza `<ContactForm />` (e `queryByRole("form")` não é `null`).

- [ ] **Step 3: Update `src/components/sections/ContactSection.tsx`**

- Remover o uso de `<ContactForm />` em `ContactSection.tsx` (sem deletar `ContactForm.tsx`).
- Trocar o grid inline `style={{ gridTemplateColumns: "1fr 1fr" }}` por Tailwind responsivo `grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-[8%] items-start`.
- Na coluna esquerda: manter o eyebrow `06 / Vamos construir`, o `h2#contato-heading` (`Seu próximo passo começa aqui.`), atualizar o parágrafo para o contato direto e incluir atalhos `Abrir página /link ↗` (`Link href="/link"`) e `<CopyLinkButton url={`${siteConfig.url}/link`} label="Copiar link de contato" />`.
- Na coluna direita: container arredondado (`rounded-[24px] border border-[var(--color-border)]`) com brilho radial `#1E1B4B → #121726`, `<AsciiBackground opacity={0.1} />` e `<ContactHub showWebsiteLink={false} actionLabel="WhatsApp" />`.

- [ ] **Step 4: Run full verification suite (tests, typecheck, lint, production build)**

Run:
```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```
Expected:
- `npm test`: exit 0, todas as suítes passando (incluindo `ContactForm.test.tsx`, `site-seo-security.test.ts`, `globals.test.ts`, `a11y-sections.test.tsx`, `Navbar.test.tsx` e os 3 novos arquivos de teste).
- `npx tsc --noEmit`: exit 0, sem erros de tipo.
- `npm run lint`: exit 0, sem erros ESLint.
- `npm run build`: exit 0, com `/`, `/link`, `/politica-de-privacidade` e `/sitemap.xml` compilados sem erros de `cacheComponents`.

- [ ] **Step 5: Commit**

```bash
git add src/components/sections/ContactSection.tsx src/components/sections/__tests__/ContactSection.test.tsx
git commit -m "feat(contact): substituir formulário por ContactHub na seção #contato"
```
