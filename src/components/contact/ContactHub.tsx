import {
  getInstagramChannel,
  getTeamMembers,
  WEBSITE_CHANNEL,
  type ChannelLink,
  type TeamMemberLink,
} from "@/data/contact-links";
import { ChannelLinkCard } from "./ChannelLinkCard";
import { MemberLinkCard } from "./MemberLinkCard";

interface ContactHubProps {
  members?: TeamMemberLink[];
  instagram?: ChannelLink;
  showWebsiteLink?: boolean;
  actionLabel?: string;
  teamHeading?: string;
  teamHint?: string;
  channelsHeading?: string;
  headingLevel?: "h2" | "h3";
}

export function ContactHub({
  members = getTeamMembers(),
  instagram = getInstagramChannel(),
  showWebsiteLink = false,
  actionLabel = "WhatsApp",
  teamHeading = "01 / Fale com o time",
  teamHint = "WhatsApp direto",
  channelsHeading = "02 / Canais oficiais",
  headingLevel = "h2",
}: ContactHubProps) {
  const Heading = headingLevel;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <Heading className="m-0 inline-flex items-center gap-2 font-mono text-[10.5px] font-normal uppercase tracking-[0.13em] text-[var(--color-lavender)]">
            <span
              aria-hidden="true"
              className="text-[8px] text-[var(--color-accent)]"
            >
              ●
            </span>
            {teamHeading}
          </Heading>
          <span className="font-mono text-[10.5px] text-[var(--color-muted)]">
            {teamHint}
          </span>
        </div>

        <ul
          aria-label="Contato direto via WhatsApp"
          className="m-0 flex list-none flex-col gap-[11px] p-0"
        >
          {members.map((member) => (
            <li key={member.id}>
              <MemberLinkCard member={member} actionLabel={actionLabel} />
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-white/[0.08] pt-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <Heading className="m-0 inline-flex items-center gap-2 font-mono text-[10.5px] font-normal uppercase tracking-[0.13em] text-[var(--color-lavender)]">
            <span
              aria-hidden="true"
              className="text-[8px] text-[var(--color-accent)]"
            >
              ●
            </span>
            {channelsHeading}
          </Heading>
        </div>

        <ul
          aria-label="Canais oficiais da B2byte"
          className="m-0 flex list-none flex-col gap-[11px] p-0"
        >
          <li>
            <ChannelLinkCard channel={instagram} variant="featured" />
          </li>
          {showWebsiteLink && (
            <li>
              <ChannelLinkCard channel={WEBSITE_CHANNEL} variant="default" />
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
