import Link from "next/link";
import { ContactHub } from "@/components/contact/ContactHub";
import { CopyLinkButton } from "@/components/contact/CopyLinkButton";
import { AsciiBackground } from "@/components/graphics/AsciiBackground";
import { buttonVariants } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";

export function ContactSection() {
  return (
    <section
      id="contato"
      className="py-[110px]"
      aria-labelledby="contato-heading"
    >
      <div className="w-[min(1480px,calc(100%-48px))] md:w-[min(1480px,calc(100%-100px))] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-[8%] items-start">
          <div>
            <span
              className="font-mono text-[12px] uppercase tracking-[0.13em] text-[var(--color-lavender)] block mb-[30px] before:content-['●'] before:text-[var(--color-accent)] before:mr-[10px] before:text-[9px]"
              aria-hidden="true"
            >
              06 / Vamos construir
            </span>
            <h2
              id="contato-heading"
              className="font-display font-medium tracking-[-0.065em] leading-[1.02] text-[var(--color-brand-text)]"
              style={{ fontSize: "clamp(38px,5.1vw,76px)", marginTop: 0 }}
            >
              Seu próximo passo começa{" "}
              <span className="text-[var(--color-accent)]">aqui.</span>
            </h2>
            <p className="text-[var(--color-muted)] mt-6 max-w-[440px]">
              Escolha um dos nossos sócios para conversar direto no WhatsApp ou
              acompanhe nosso trabalho no Instagram. Toda boa solução começa com
              uma conversa.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/link"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                Abrir página /link <span aria-hidden="true">↗</span>
              </Link>
              <CopyLinkButton
                url={`${siteConfig.url}/link`}
                label="Copiar link de contato"
              />
            </div>
          </div>

          <div
            className="relative isolate overflow-hidden rounded-[24px] border border-[var(--color-border)] p-5 sm:p-6"
            style={{
              background:
                "radial-gradient(ellipse at 82% 85%, rgba(30,27,75,0.92) 0%, #121726 70%)",
            }}
          >
            <AsciiBackground opacity={0.1} />
            <div className="relative z-[1]">
              <ContactHub
                showWebsiteLink={false}
                actionLabel="WhatsApp"
                teamHeading="WhatsApp direto com o time"
                teamHint="Escolha com quem falar"
                channelsHeading="Redes"
                headingLevel="h3"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
