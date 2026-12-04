import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const root = process.cwd();

describe("Brand SVG assets (nova logo B2byte)", () => {
  it("logo-primary.svg possui o novo símbolo vetorial com gradientes roxos e fundo transparente", () => {
    const svg = readFileSync(
      path.resolve(root, "public/images/logo-primary.svg"),
      "utf8"
    );

    expect(svg).toContain('aria-label="B2byte Software Engineering"');
    expect(svg).toContain('data-mark="b2byte-ribbon"');
    expect(svg).toContain("<linearGradient");
    expect(svg).not.toMatch(/<rect[^>]*width="100%"/);
  });

  it("logo-mono-white.svg possui o novo símbolo vetorial monocromático branco", () => {
    const svg = readFileSync(
      path.resolve(root, "public/images/logo-mono-white.svg"),
      "utf8"
    );

    expect(svg).toContain('aria-label="B2byte Software Engineering"');
    expect(svg).toContain('data-mark="b2byte-ribbon"');
    expect(svg).not.toContain("#4F46E5");
    expect(svg).not.toContain("#8B7CF6");
  });

  it("src/app/icon.svg usa o novo símbolo geométrico no favicon", () => {
    const svg = readFileSync(path.resolve(root, "src/app/icon.svg"), "utf8");

    expect(svg).toContain('viewBox="0 0 128 128"');
    expect(svg).toContain('data-mark="b2byte-ribbon"');
  });

  it("HeroSection.tsx usa preload no lugar de priority depreciado no Next.js 16", () => {
    const hero = readFileSync(
      path.resolve(root, "src/components/sections/HeroSection.tsx"),
      "utf8"
    );

    expect(hero).toContain("preload");
    expect(hero).not.toMatch(/\bpriority\b/);
  });
});
