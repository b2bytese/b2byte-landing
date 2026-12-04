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
    expect(
      screen.getByRole("heading", { level: 1, name: /B2byte/i })
    ).toBeTruthy();
    expect(screen.getByText("José Henrique")).toBeTruthy();
    expect(screen.getByText("Bruno César")).toBeTruthy();
    expect(screen.getByText("Pedro Henrique")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Instagram/i })).toBeTruthy();
    expect(
      screen.getByRole("link", { name: /Site Oficial/i }).getAttribute("href")
    ).toBe("/");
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
    const linkEntry = entries.find(
      (entry) => entry.url === `${siteConfig.url}/link`
    );
    expect(linkEntry).toBeDefined();
    expect(linkEntry?.lastModified).toEqual(entries[0].lastModified);
  });
});
