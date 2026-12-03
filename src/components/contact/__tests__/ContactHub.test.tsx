import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemberLinkCard } from "@/components/contact/MemberLinkCard";
import { ChannelLinkCard } from "@/components/contact/ChannelLinkCard";
import { CopyLinkButton } from "@/components/contact/CopyLinkButton";
import { ContactHub } from "@/components/contact/ContactHub";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("MemberLinkCard", () => {
  it("renderiza link externo seguro quando href existe", () => {
    render(
      <MemberLinkCard
        member={{
          id: "jose-henrique",
          name: "José Henrique",
          initials: "JH",
          role: "Sócio • B2byte Software Engineering",
          href: "https://wa.me/5561994576678",
        }}
      />
    );

    const link = screen.getByRole("link", { name: /José Henrique/i });
    expect(link.getAttribute("href")).toBe("https://wa.me/5561994576678");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
    expect(link.getAttribute("rel")).toContain("noreferrer");
  });

  it("renderiza estado desabilitado sem link quebrado quando href é null", () => {
    render(
      <MemberLinkCard
        member={{
          id: "bruno-cesar",
          name: "Bruno César",
          initials: "BC",
          role: "Sócio • B2byte Software Engineering",
          href: null,
        }}
      />
    );

    expect(screen.queryByRole("link", { name: /Bruno César/i })).toBeNull();
    const disabledCard = screen
      .getByText("Bruno César")
      .closest("button[disabled][aria-disabled='true']");
    expect(disabledCard).not.toBeNull();
    expect(screen.getByText(/Em breve/i)).toBeTruthy();
  });
});

describe("ChannelLinkCard", () => {
  it("usa target=_blank e rel seguro para canais externos e link interno para rotas locais", () => {
    const { rerender } = render(
      <ChannelLinkCard
        variant="featured"
        channel={{
          id: "instagram",
          label: "Instagram",
          handle: "@b2byte.se",
          description: "Conteúdo técnico, bastidores e projetos",
          href: "https://www.instagram.com/b2byte.se/",
          external: true,
        }}
      />
    );

    const igLink = screen.getByRole("link", { name: /Instagram/i });
    expect(igLink.getAttribute("target")).toBe("_blank");
    expect(igLink.getAttribute("rel")).toContain("noopener");

    rerender(
      <ChannelLinkCard
        channel={{
          id: "website",
          label: "Site Oficial",
          handle: "b2byte.com",
          description: "Conheça nossas soluções e nosso processo",
          href: "/",
          external: false,
        }}
      />
    );

    const siteLink = screen.getByRole("link", { name: /Site Oficial/i });
    expect(siteLink.getAttribute("href")).toBe("/");
    expect(siteLink.getAttribute("target")).toBeNull();
  });
});

describe("CopyLinkButton", () => {
  it("copia URL e anuncia confirmação via aria-live", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<CopyLinkButton url="https://b2byte.com.br/link" />);
    fireEvent.click(screen.getByRole("button", { name: /Copiar link/i }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith("https://b2byte.com.br/link");
      expect(screen.getByText(/Link copiado/i)).toBeTruthy();
    });
  });

  it("não lança erro quando clipboard rejeita", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<CopyLinkButton url="https://b2byte.com.br/link" />);
    fireEvent.click(screen.getByRole("button", { name: /Copiar link/i }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });
    expect(screen.queryByText(/Link copiado/i)).toBeNull();
  });
});

describe("ContactHub", () => {
  it("renderiza listas semânticas dos 3 integrantes e do Instagram, controlando Site Oficial via showWebsiteLink", () => {
    const { rerender } = render(<ContactHub showWebsiteLink={false} />);

    const teamList = screen.getByRole("list", { name: /WhatsApp/i });
    expect(teamList.querySelectorAll("li")).toHaveLength(3);
    expect(screen.getByText("José Henrique")).toBeTruthy();
    expect(screen.getByText("Bruno César")).toBeTruthy();
    expect(screen.getByText("Pedro Henrique")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Instagram/i })).toBeTruthy();
    expect(screen.queryByRole("link", { name: /Site Oficial/i })).toBeNull();

    rerender(<ContactHub showWebsiteLink headingLevel="h2" />);
    expect(
      screen.getByRole("link", { name: /Site Oficial/i }).getAttribute("href")
    ).toBe("/");
    expect(
      screen.getByRole("heading", { level: 2, name: /01 \/ Fale com o time/i })
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { level: 2, name: /02 \/ Canais oficiais/i })
    ).toBeTruthy();
  });
});
