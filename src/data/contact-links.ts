import { siteConfig } from "@/config/site";
import {
  buildWhatsAppUrl,
  resolveInstagramTarget,
  resolveNonEmptyString,
} from "@/lib/contact-links";

export interface TeamMemberLink {
  id: string;
  name: string;
  initials: string;
  role: string;
  href: string | null;
}

export interface ChannelLink {
  id: string;
  label: string;
  handle: string;
  description: string;
  href: string;
  external: boolean;
}

const DEFAULT_TEAM_CONFIG = [
  {
    id: "jose-henrique",
    name: "José Henrique",
    initials: "JH",
    role: "Sócio • B2byte Software Engineering",
    phone: resolveNonEmptyString(
      process.env.NEXT_PUBLIC_WPP_JOSE,
      "+55 61 994576678"
    ),
    defaultMessage:
      "Olá José Henrique! Vim pelo site da B2byte e gostaria de conversar sobre um projeto.",
  },
  {
    id: "bruno-cesar",
    name: "Bruno César",
    initials: "BC",
    role: "Sócio • B2byte Software Engineering",
    phone: resolveNonEmptyString(
      process.env.NEXT_PUBLIC_WPP_BRUNO,
      "+55 61 99631-7426"
    ),
    defaultMessage:
      "Olá Bruno César! Vim pelo site da B2byte e gostaria de conversar sobre um projeto.",
  },
  {
    id: "pedro-henrique",
    name: "Pedro Henrique",
    initials: "PH",
    role: "Sócio • B2byte Software Engineering",
    phone: resolveNonEmptyString(
      process.env.NEXT_PUBLIC_WPP_PEDRO,
      "+55 61 99839-2552"
    ),
    defaultMessage:
      "Olá Pedro Henrique! Vim pelo site da B2byte e gostaria de conversar sobre um projeto.",
  },
] as const;

export const TEAM_MEMBERS: readonly TeamMemberLink[] = DEFAULT_TEAM_CONFIG.map(
  (member) => ({
    id: member.id,
    name: member.name,
    initials: member.initials,
    role: member.role,
    href: buildWhatsAppUrl(member.phone, member.defaultMessage),
  })
);

export function getTeamMembers(): TeamMemberLink[] {
  return [...TEAM_MEMBERS];
}

export function getInstagramChannel(): ChannelLink {
  const { href, handle } = resolveInstagramTarget(
    process.env.NEXT_PUBLIC_INSTAGRAM_URL,
    process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE
  );

  return {
    id: "instagram",
    label: "Instagram",
    handle,
    description: "Conteúdo técnico, bastidores e projetos",
    href,
    external: true,
  };
}

export const WEBSITE_CHANNEL: ChannelLink = {
  id: "website",
  label: "Site Oficial",
  handle: new URL(siteConfig.url).host,
  description: "Conheça nossas soluções e nosso processo",
  href: "/",
  external: false,
};
