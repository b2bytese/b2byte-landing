import Link from "next/link";
import { Globe } from "lucide-react";
import type { ChannelLink } from "@/data/contact-links";
import { cn } from "@/lib/utils";

function InstagramGlyph() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

interface ChannelLinkCardProps {
  channel: ChannelLink;
  variant?: "featured" | "default";
}

export function ChannelLinkCard({
  channel,
  variant = "default",
}: ChannelLinkCardProps) {
  const isFeatured = variant === "featured";

  const className = cn(
    "group relative flex w-full items-center justify-between gap-3.5 rounded-[16px] border px-4 py-3.5 text-left",
    "transition-all duration-[var(--duration-normal)] ease-out hover:-translate-y-0.5 hover:border-[var(--color-accent)]",
    "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-accent)]",
    isFeatured
      ? "border-[#8B7CF6]/50"
      : "border-[var(--color-border)] bg-[var(--color-surface)]"
  );

  const style = isFeatured
    ? {
        background:
          "radial-gradient(ellipse at 12% 0%, rgba(139,124,246,0.22) 0%, transparent 58%), radial-gradient(ellipse at 95% 100%, rgba(80,70,229,0.26) 0%, #121726 70%)",
      }
    : undefined;

  const content = (
    <>
      <div className="flex min-w-0 items-center gap-3.5">
        <div
          aria-hidden="true"
          className="flex size-[42px] shrink-0 items-center justify-center rounded-[12px] border border-[#8B7CF6]/35 bg-[#5046E5]/16 text-[var(--color-lavender)]"
        >
          {channel.id === "instagram" ? (
            <InstagramGlyph />
          ) : (
            <Globe size={20} aria-hidden="true" />
          )}
        </div>

        <div className="min-w-0">
          <span className="flex flex-wrap items-center gap-2 font-display text-[15.5px] font-medium tracking-[-0.02em] text-[var(--color-brand-text)]">
            <span>{channel.label}</span>
            <span className="font-mono text-[11px] font-normal text-[var(--color-lavender)]">
              {channel.handle}
            </span>
          </span>
          <span className="mt-0.5 block truncate text-[12.5px] text-[var(--color-muted)]">
            {channel.description}
          </span>
        </div>
      </div>

      <span
        aria-hidden="true"
        className={cn(
          "flex size-[34px] shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[#0B0F1A]/55 text-sm text-[var(--color-lavender)]",
          "transition-all duration-[var(--duration-fast)]",
          "group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-[var(--color-accent)] group-hover:bg-[var(--color-accent)] group-hover:text-[var(--color-background)]"
        )}
      >
        ↗
      </span>
    </>
  );

  if (channel.external || !channel.href.startsWith("/")) {
    return (
      <a
        href={channel.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${channel.label} ${channel.handle}`}
        className={className}
        style={style}
      >
        {content}
      </a>
    );
  }

  return (
    <Link
      href={channel.href}
      aria-label={`${channel.label} ${channel.handle}`}
      className={className}
      style={style}
    >
      {content}
    </Link>
  );
}
