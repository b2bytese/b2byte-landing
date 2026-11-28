import { describe, it, expect } from "vitest";
import {
  CONTACT_REQUIRED_MESSAGE,
  emptyBriefing,
  maskPhone,
  parseBriefingPayload,
  validateBriefing,
  validateBriefingField,
} from "@/lib/briefing";

const valid = {
  ...emptyBriefing(),
  name: "Padaria Pão Quentinho",
  segment: "Padaria",
  description: "Padaria artesanal com pães e bolos.",
  location: "Planaltina, DF",
  audience: "Famílias da região",
  whatsapp: "(61) 99999-8888",
};

describe("maskPhone", () => {
  it("formata celular e fixo", () => {
    expect(maskPhone("61999998888")).toBe("(61) 99999-8888");
    expect(maskPhone("6133334444")).toBe("(61) 3333-4444");
    expect(maskPhone("619")).toBe("(61) 9");
    expect(maskPhone("")).toBe("");
  });

  it("remove +55 e limita a 11 dígitos", () => {
    expect(maskPhone("+55 61 99999-8888")).toBe("(61) 99999-8888");
    expect(maskPhone("619999988881234")).toBe("(61) 99999-8888");
  });
});

describe("validateBriefing", () => {
  it("aceita um briefing válido", () => {
    expect(validateBriefing(valid)).toEqual({});
  });

  it("exige os campos obrigatórios", () => {
    const errors = validateBriefing({ ...valid, name: "", description: "curto" });
    expect(errors.name).toBe("Preencha este campo.");
    expect(errors.description).toMatch(/pelo menos 10/);
  });

  it("exige WhatsApp ou e-mail", () => {
    const errors = validateBriefing({ ...valid, whatsapp: "" });
    expect(errors.whatsapp).toBe(CONTACT_REQUIRED_MESSAGE);
    expect(errors.email).toBe(CONTACT_REQUIRED_MESSAGE);
    expect(validateBriefing({ ...valid, whatsapp: "", email: "a@b.com.br" })).toEqual({});
  });

  it("valida telefone, e-mail e Instagram", () => {
    expect(validateBriefingField("whatsapp", "(61) 9999")).toMatch(/DDD/);
    expect(validateBriefingField("email", "nada")).toMatch(/e-mail válido/);
    expect(validateBriefingField("instagram", "@pao.quentinho")).toBe("");
    expect(validateBriefingField("instagram", "https://instagram.com/pao")).toBe("");
    expect(validateBriefingField("instagram", "não é link")).toMatch(/@ ou um link/);
  });
});

describe("parseBriefingPayload", () => {
  it("recusa campos desconhecidos e tipos errados", () => {
    expect(parseBriefingPayload({ ...valid, prompt: "x" })).toBeNull();
    expect(parseBriefingPayload({ ...valid, name: 1 })).toBeNull();
    expect(parseBriefingPayload([])).toBeNull();
  });

  it("separa o honeypot", () => {
    const parsed = parseBriefingPayload({ ...valid, company_site: " bot " });
    expect(parsed?.honeypot).toBe("bot");
    expect(parsed?.data.name).toBe(valid.name);
  });
});
