import { MessageCircle } from "lucide-react";
import type { TeamMemberLink } from "@/data/contact-links";
import { cn } from "@/lib/utils";

interface MemberLinkCardProps {
  member: TeamMemberLink;
  actionLabel?: string;
}

const CARD_BASE_CLASSES = cn(
  "group relative flex w-full items-center justify-between gap-3.5 rounded-[16px] border border-[var(--color-border)] px-4 py-3.5 text-left",
  "transition-all duration-[var(--duration-normal)] ease-out"
);

const CARD_INTERACTIVE_CLASSES = cn(
  "hover:-translate-y-0.5 hover:border-[var(--color-accent)]",
  "hover:shadow-[0_12px_30px_rgba(11,15,26,0.55),0_0_0_1px_rgba(139,124,246,0.18)]",
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-accent)]"
);

export function MemberLinkCard({
  member,
  actionLabel = "WhatsApp",
}: MemberLinkCardProps) {
  const cardBackground = {
    background:
      "radial-gradient(ellipse at 92% 50%, rgba(30,27,75,0.72) 0%, rgba(18,23,38,0.96) 68%)",
  };

  const innerContent = (
    <>
      <div className="flex min-w-0 items-center gap-3.5">
        <div
          aria-hidden="true"
          className="relative flex size-11 shrink-0 items-center justify-center rounded-[13px] border border-[#8B7CF6]/40 font-display text-sm font-semibold tracking-[-0.02em] text-[var(--color-brand-text)]"
          style={{
            background:
              "linear-gradient(145deg, rgba(80,70,229,0.42), rgba(30,27,75,0.92))",
          }}
        >
          {member.initials}
          {member.href && (
            <span
              className="absolute -right-0.5 -bottom-0.5 size-[11px] rounded-full border-2 border-[var(--color-surface)] bg-[var(--color-success)]"
              style={{ boxShadow: "0 0 8px rgba(74, 222, 128, 0.55)" }}
            />
          )}
        </div>

        <div className="min-w-0">
          <span className="block font-display text-[16px] font-medium leading-[1.2] tracking-[-0.025em] text-[var(--color-brand-text)]">
            {member.name}
          </span>
          <span className="mt-0.5 block truncate text-[12.5px] leading-[1.35] text-[var(--color-muted)]">
            {member.role}
          </span>
        </div>
      </div>

      {member.href ? (
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#8B7CF6]/25 bg-[#0B0F1A]/65 px-3 py-1.5",
            "font-mono text-[11px] text-[var(--color-lavender)] transition-all duration-[var(--duration-fast)]",
            "group-hover:border-[var(--color-accent)] group-hover:bg-[var(--color-primary)] group-hover:text-white"
          )}
        >
          <MessageCircle
            size={14}
            aria-hidden="true"
            className="shrink-0 text-[var(--color-success)] transition-colors duration-[var(--duration-fast)] group-hover:text-white"
          />
          <span className="hidden sm:inline">{actionLabel}</span>
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          >
            ↗
          </span>
        </span>
      ) : (
        <span className="inline-flex shrink-0 items-center rounded-full border border-[var(--color-border)] bg-[#0B0F1A]/65 px-3 py-1.5 font-mono text-[11px] text-[var(--color-muted)]">
          Em breve
        </span>
      )}
    </>
  );

  if (!member.href) {
    return (
      <button
        type="button"
        disabled
        aria-disabled="true"
        className={cn(CARD_BASE_CLASSES, "cursor-not-allowed opacity-70")}
        style={cardBackground}
      >
        {innerContent}
      </button>
    );
  }

  return (
    <a
      href={member.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Conversar com ${member.name} no WhatsApp`}
      className={cn(CARD_BASE_CLASSES, CARD_INTERACTIVE_CLASSES)}
      style={cardBackground}
    >
      {innerContent}
    </a>
  );
}
