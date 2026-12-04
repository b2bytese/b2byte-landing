import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ContactSection } from "@/components/sections/ContactSection";

describe("ContactSection", () => {
  it("renderiza o hub de contato direto no lugar do formulário e mantém link para /link", () => {
    render(<ContactSection />);

    expect(
      screen.getByRole("heading", { name: /Seu próximo passo começa aqui\./i })
    ).toBeTruthy();
    expect(screen.queryByRole("form")).toBeNull();
    expect(screen.getByText("José Henrique")).toBeTruthy();
    expect(screen.getByText("Bruno César")).toBeTruthy();
    expect(screen.getByText("Pedro Henrique")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Instagram/i })).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: /Abrir página \/link/i })
        .getAttribute("href")
    ).toBe("/link");
  });
});
