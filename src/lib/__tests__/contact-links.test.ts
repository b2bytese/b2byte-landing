import { describe, it, expect } from "vitest";
import {
  buildWhatsAppUrl,
  resolveInstagramUrl,
  resolveInstagramTarget,
  formatInstagramHandle,
  resolveNonEmptyString,
} from "@/lib/contact-links";
import {
  getTeamMembers,
  getInstagramChannel,
  WEBSITE_CHANNEL,
} from "@/data/contact-links";
import { siteConfig } from "@/config/site";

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
  it("normaliza @handle com ponto, handle puro e URL completa do Instagram", () => {
    expect(resolveInstagramUrl("@b2byte.se")).toBe(
      "https://www.instagram.com/b2byte.se/"
    );
    expect(resolveInstagramUrl("b2byte.se")).toBe(
      "https://www.instagram.com/b2byte.se/"
    );
    expect(resolveInstagramUrl("https://instagram.com/b2byte.se/")).toBe(
      "https://www.instagram.com/b2byte.se/"
    );
    expect(
      formatInstagramHandle("https://www.instagram.com/b2byte.se/")
    ).toBe("@b2byte.se");
  });

  it("rejeita esquemas maliciosos, domínios externos e entradas vazias", () => {
    expect(resolveInstagramUrl("javascript:alert(1)")).toBeNull();
    expect(resolveInstagramUrl("https://evil.com/b2byte.se")).toBeNull();
    expect(resolveInstagramUrl("   ")).toBeNull();
  });
});

describe("contact-links data", () => {
  it("expõe os 3 integrantes oficiais com URLs wa.me válidas e o canal Instagram @b2byte.se", () => {
    const members = getTeamMembers();
    expect(members.map((m) => m.name)).toEqual([
      "José Henrique",
      "Bruno César",
      "Pedro Henrique",
    ]);
    expect(members.map((m) => m.initials)).toEqual(["JH", "BC", "PH"]);
    expect(members[0].href).toMatch(/^https:\/\/wa\.me\/5561994576678\?text=/);
    expect(members[1].href).toMatch(/^https:\/\/wa\.me\/5561996317426\?text=/);
    expect(members[2].href).toMatch(/^https:\/\/wa\.me\/5561998392552\?text=/);

    const ig = getInstagramChannel();
    expect(ig.label).toBe("Instagram");
    expect(ig.handle).toBe("@b2byte.se");
    expect(ig.href).toBe("https://www.instagram.com/b2byte.se/");
    expect(WEBSITE_CHANNEL.handle).toBe("b2byte.com");
    expect(WEBSITE_CHANNEL.handle).toBe(new URL(siteConfig.url).host);
  });

  it("ignora strings vazias ao resolver env vars de Instagram e WhatsApp", () => {
    expect(resolveInstagramTarget("", "@nova.conta")).toEqual({
      href: "https://www.instagram.com/nova.conta/",
      handle: "@nova.conta",
    });
    expect(resolveInstagramTarget("   ", "   ")).toEqual({
      href: "https://www.instagram.com/b2byte.se/",
      handle: "@b2byte.se",
    });
    expect(resolveNonEmptyString("   ", "+55 61 994576678")).toBe(
      "+55 61 994576678"
    );
  });
});
