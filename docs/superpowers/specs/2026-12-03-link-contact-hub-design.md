# B2byte `/link` & Hub de Contato Direto — Design Spec

**Data:** 2026-12-03
**Repositório:** `b2byte-landing` (Next.js 16.4.6, React 19, Tailwind CSS v4)
**Protótipo visual aprovado:** `c:/Users/jhenriquedsm/Documents/b2byte/design-system-link.html`

## 1. Intenção e Por Quê

A B2byte precisa de uma experiência estilo *linkme* (`b2byte.com/link`) para a bio do Instagram e compartilhamento direto, centralizando o Instagram oficial e o contato direto via WhatsApp com os três integrantes da equipe (**José Henrique**, **Bruno César** e **Pedro Henrique**).

Na landing page principal (`/`), o formulário de contato por e-mail cria fricção desnecessária para leads que preferem conversa imediata. Por isso, o mesmo hub de contato direto substitui o formulário dentro da seção `#contato`, mantendo o formulário atual (`ContactForm.tsx`) e o endpoint `/api/contact` preservados no repositório (apenas fora de cena por enquanto).

## 2. Objetivos, Não-Objetivos e Anti-Objetivos

- **Objetivos:**
  - Criar a rota dedicada `/link` mobile-first, pronta para a bio do Instagram e compartilhamento direto.
  - Criar um mini Design System de componentes reutilizáveis (`MemberLinkCard`, `ChannelLinkCard`, `CopyLinkButton`, `ContactHub`) 100% alinhado aos tokens de `src/app/globals.css`.
  - Substituir `<ContactForm />` por `<ContactHub />` dentro de `src/components/sections/ContactSection.tsx`, mantendo a estética e o layout da landing page.
  - Centralizar todos os dados (nomes, iniciais, subtítulos, números de WhatsApp, mensagem pré-preenchida e Instagram) em uma única fonte tipada, configurável via código ou variáveis `NEXT_PUBLIC_*`.
- **Não-Objetivos:**
  - Remover `ContactForm.tsx`, `src/app/api/contact/route.ts`, `src/lib/resend.ts` ou os testes existentes do formulário.
  - Alterar `DEFAULT_SITE_URL` (`https://b2byte.com.br`) ou quebrar invariantes de SEO/LGPD já testadas em `site-seo-security.test.ts`.
  - Construir CMS ou painel administrativo para editar links.
- **Anti-Objetivos (o que seria falha mesmo funcionando):**
  - Quebrar a identidade índigo da B2byte usando blocos verdes genéricos de WhatsApp.
  - Gerar links `wa.me` quebrados ou inseguros (`https://wa.me/`, `javascript:`) quando um telefone ainda não foi preenchido ou contém máscara/espaços.
  - Introduzir regras CSS globais fora de `@layer base` (quebrando `globals.test.ts` e o cascade Tailwind v4).
  - Usar APIs depreciadas do Next.js 16 (ex.: `<Image priority />` em vez de `<Image preload />`).

## 3. Restrições Técnicas

- **Next.js 16.4.6** com `cacheComponents: true` e `partialPrefetching: true` em `next.config.ts`: todas as páginas (`/`, `/link`, `/politica-de-privacidade`) e `sitemap.ts` precisam pré-renderizar estaticamente sem erros dinâmicos.
- **Tailwind CSS v4 (`4.3.3`)**: respeitar tokens `@theme` de `src/app/globals.css` (`#0B0F1A`, `#121726`, `#1E1B4B`, `#5046E5`, `#8B7CF6`, `#C7C1FF`, `#F5F7FF`, `#A9B0C5`, `#34394F`, `#4ADE80`) sem adicionar regras globais unlayered.
- **Fontes:** `Space Grotesk` (`--font-display`), `Inter` (`--font-body`), `IBM Plex Mono` (`--font-mono`).
- **Acessibilidade:** skip-link `#main-content` em `/link`, listas semânticas `<ul>`/`<li>` com `aria-label`, foco visível (`focus-visible`), contraste adequado, `rel="noopener noreferrer"` em links externos com `target="_blank"`, `aria-live="polite"` no botão de copiar link e respeito a `prefers-reduced-motion`.
- **Idioma:** toda UI, acessibilidade e metadados em `pt-BR`.

## 4. Abordagens Consideradas

| Abordagem | Descrição | Tradeoffs | Decisão |
| --- | --- | --- | --- |
| **Caminho 1 — Rota `/link` + `ContactHub` compartilhado em `#contato`** | Cria `/link` como página link-in-bio dedicada e reutiliza o mesmo `ContactHub` dentro de `ContactSection.tsx` no lugar de `ContactForm`. | Um único conjunto de dados e componentes sincroniza os dois pontos de entrada; zero cliques extras para quem rola a home até `#contato`. | **Escolhida** |
| **Caminho 2 — Apenas rota `/link`, CTAs redirecionam** | Remove o conteúdo de `#contato` na home e direciona todos os botões de contato para `/link`. | Menos código na home, porém cria um salto de página obrigatório para quem já está lendo a landing page. | Descartada |

## 5. Arquitetura e Componentes Aprovados

### 5.1 Camada de Dados & URL Helpers
- `src/lib/contact-links.ts`:
  - `buildWhatsAppUrl(phone?: string | null, message?: string): string | null` — limpa caracteres não numéricos, exige entre 10 e 15 dígitos (padrão E.164 sem `+`), retorna `https://wa.me/<digits>` (com `?text=<encoded>` quando `message` não for vazia) ou `null` se inválido/ausente.
  - `resolveInstagramUrl(raw?: string | null): string | null` — aceita URL `https://instagram.com/...` / `https://www.instagram.com/...` ou `@handle`/`handle` (caracteres `[a-zA-Z0-9._]`), rejeita esquemas perigosos (`javascript:`, `data:`, `http:` não-instagram) e retorna URL canônica `https://www.instagram.com/<handle>/` ou `null`.
- `src/data/contact-links.ts`:
  - `TEAM_MEMBERS`: lista tipada com **José Henrique** (`JH`), **Bruno César** (`BC`) e **Pedro Henrique** (`PH`), cada um com `id`, `name`, `initials`, `role` (`"Sócio • B2byte Software Engineering"`), `phone` (lido de `NEXT_PUBLIC_WPP_JOSE`, `NEXT_PUBLIC_WPP_BRUNO`, `NEXT_PUBLIC_WPP_PEDRO`) e `defaultMessage`.
  - `INSTAGRAM_CHANNEL`: handle (`NEXT_PUBLIC_INSTAGRAM_HANDLE` ou `@b2byte`) e URL resolvida via `resolveInstagramUrl(process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE ?? "b2byte")`.
- `src/config/site.ts`:
  - Popula `social.instagram` a partir da mesma resolução segura.
  - Adiciona `{ label: "Links", href: "/link" }` em `siteConfig.footer.links` (respeitando a regra de não iniciar com `#`).

### 5.2 Componentes Reutilizáveis (`src/components/contact/`)
- **`MemberLinkCard`**:
  - Card com fundo radial (`radial-gradient(ellipse at 92% 50%, rgba(30,27,75,0.72), rgba(18,23,38,0.96) 68%)`), borda `var(--color-border)` que acende para `var(--color-accent)` no hover com elevação `-2px`.
  - Avatar monograma (`44×44`, `rounded-[13px]`) com micro-ponto verde (`#4ADE80`) de disponibilidade.
  - Pill de ação à direita com ícone de conversa/WhatsApp em `#4ADE80` (passando para fundo `#5046E5` e texto branco no hover) + seta `↗`.
  - Quando `href` é `null` (número ainda não configurado), renderiza como item informativo desabilitado (`aria-disabled="true"`, badge `"Em breve"`) sem quebrar o layout nem gerar link inválido.
- **`ChannelLinkCard`**:
  - Variante `featured` (aura Electric Indigo + Soft Violet para o Instagram `@b2byte`) e variante `default` (superfície `#121726` para o Site Oficial `b2byte.com`).
  - Usa `next/link` para rotas internas (`href.startsWith("/")`) e `<a>` com `target="_blank" rel="noopener noreferrer"` para URLs externas.
- **`CopyLinkButton`** (`"use client"`):
  - Botão `ghost` `sm` que copia a URL pública `/link` usando `navigator.clipboard.writeText` com feedback visual temporário (`"Link copiado!"`) anunciado por `aria-live="polite"`.
- **`ContactHub`**:
  - Composição compartilhada entre `/link` e `#contato`:
    - Grupo 1: lista semântica `<ul>` dos 3 `MemberLinkCard`s (WhatsApp direto).
    - Grupo 2: lista semântica `<ul>` dos canais (`Instagram` + opcionalmente `Site Oficial` via prop `showWebsiteLink`).

### 5.3 Páginas e Integrações
- **`src/app/link/page.tsx`**:
  - Layout centralizado mobile-first (`max-w-[460px]` em mobile, confortável até `520px` em desktop) dentro de container com `AsciiBackground` e brilho radial `#1E1B4B → #0B0F1A`.
  - Avatar 3D (`public/images/logo-avatar-3d.png`) renderizado via `<Image preload />` com anel gradiente Electric Indigo, badge `Engineering Meets Design`, título `B2byte`, bio curta e localização (`Brasília, Brasil`).
  - `<ContactHub showWebsiteLink />` + rodapé discreto com `B2BYTE / LINK HUB` e link `Ir para o site ↗` (`/`).
  - Metadados completos (`canonical: "/link"`, OpenGraph e Twitter Card).
- **`src/components/sections/ContactSection.tsx`**:
  - Substitui `<ContactForm />` pelo `<ContactHub showWebsiteLink={false} />` dentro do container radial com `AsciiBackground`.
  - Corrige o grid inline `style={{ gridTemplateColumns: "1fr 1fr" }}` para Tailwind responsivo (`grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-[8%]`).
  - Mantém o título `06 / Vamos construir` / `Seu próximo passo começa aqui.` na coluna esquerda, adicionando atalhos `Abrir página /link ↗` e `CopyLinkButton`.
- **`src/app/sitemap.ts`**:
  - Inclui `${siteConfig.url}/link` com `lastModified: LAST_MODIFIED` determinístico.

## 6. Decisões em Aberto para o Implementador
- Ícones vetoriais via `lucide-react` (`MessageCircle`, `Instagram`, `Globe`, `Check`, `Copy`, `ArrowUpRight`) ou SVG inline mínimo consistente com o projeto.
- Exatamente qual `defaultMessage` amigável em `pt-BR` pré-preencher no WhatsApp (ex.: `"Olá <Nome>! Vim pelo site da B2byte e gostaria de conversar sobre um projeto."`).
