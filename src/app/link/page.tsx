import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ContactHub } from "@/components/contact/ContactHub";
import { AsciiBackground } from "@/components/graphics/AsciiBackground";
import { Badge } from "@/components/ui/Badge";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Links & Contato",
  description: `Canais oficiais e contato direto via WhatsApp com a equipe da ${siteConfig.name}.`,
  alternates: {
    canonical: "/link",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: siteConfig.name,
    url: "/link",
    title: `Links & Contato | ${siteConfig.name}`,
    description: `Canais oficiais e contato direto via WhatsApp com a equipe da ${siteConfig.name}.`,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} — Links e Contato Direto`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `Links & Contato | ${siteConfig.name}`,
    description: `Canais oficiais e contato direto via WhatsApp com a equipe da ${siteConfig.name}.`,
    images: ["/twitter-image"],
  },
};

export default function LinkPage() {
  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12"
      style={{
        background:
          "radial-gradient(circle at 50% 0%, rgba(30,27,75,0.55) 0%, #0B0F1A 55%)",
      }}
    >
      <div
        className="relative isolate w-full max-w-[500px] overflow-hidden rounded-[28px] border border-[#8B7CF6]/30 shadow-[0_32px_80px_rgba(0,0,0,0.65)]"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, #1E1B4B 0%, #0B0F1A 56%)",
        }}
      >
        <AsciiBackground opacity={0.12} />

        <div className="relative z-[1] flex flex-col gap-7 px-5 py-9 sm:px-8 sm:py-10">
          {/* Brand header */}
          <header className="flex flex-col items-center gap-3.5 text-center">
            <div
              className="rounded-[26px] p-1"
              style={{
                background:
                  "linear-gradient(135deg, var(--color-accent) 0%, var(--color-primary) 50%, rgba(139,124,246,0.25) 100%)",
                boxShadow: "0 12px 36px rgba(80, 70, 229, 0.32)",
              }}
            >
              <Image
                src="/images/logo-avatar-3d.png"
                alt="Logo B2byte Software Engineering"
                width={82}
                height={82}
                preload
                className="block rounded-[22px] bg-[var(--color-background)] object-cover"
              />
            </div>

            <div className="flex flex-col items-center gap-2.5">
              <Badge withDot>Engineering Meets Design</Badge>
              <h1 className="m-0 font-display text-[28px] font-semibold leading-[1.05] tracking-[-0.05em] text-[var(--color-brand-text)]">
                B<span className="text-[var(--color-accent)]">2</span>byte
              </h1>
            </div>

            <p className="m-0 max-w-[340px] text-sm leading-[1.55] text-[var(--color-muted)]">
              Soluções digitais sob medida. Sites, sistemas e automações
              construídos com engenharia de software.
            </p>

            <div className="inline-flex items-center gap-2.5 font-mono text-[11px] tracking-[0.04em] text-[var(--color-muted)]">
              <span>{siteConfig.location}</span>
              <span aria-hidden="true">•</span>
              <span>Software Engineering</span>
            </div>
          </header>

          {/* Shared ContactHub */}
          <ContactHub showWebsiteLink actionLabel="Conversar" />

          {/* Footer strip */}
          <footer className="flex items-center justify-between gap-3 border-t border-white/[0.08] pt-4 font-mono text-[10.5px] text-[var(--color-muted)]">
            <span>B2BYTE / LINK HUB</span>
            <Link
              href="/"
              className="text-[var(--color-lavender)] transition-colors hover:text-[var(--color-brand-text)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-accent)] rounded"
            >
              Ir para o site <span aria-hidden="true">↗</span>
            </Link>
          </footer>
        </div>
      </div>
    </main>
  );
}
