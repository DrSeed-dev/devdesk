import { describe, expect, it } from "vitest";
import indexHtml from "../../index.html?raw";
import themesCss from "../styles/themes.css?raw";
import { DARK_THEMES, LIGHT_THEMES, normalizeAppearance } from "./themes";

const STOPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const BUILT_IN = ["navy", "cool"]; // use Tailwind's own colours, so no CSS rules

type Vars = Record<string, string>;

function cssVarsFor(id: string): Vars {
  const block = new RegExp(
    `\\[data-(?:dark|light)-theme="${id}"\\]\\s*\\{([^}]*)\\}`,
  ).exec(themesCss);
  const vars: Vars = {};
  for (const [, name, value] of (block?.[1] ?? "").matchAll(
    /(--[\w-]+):\s*([^;]+);/g,
  )) {
    vars[name] = value.trim();
  }
  return vars;
}

function luminance(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const themed = [
  ...DARK_THEMES.map((t) => ({ ...t, mode: "dark" as const })),
  ...LIGHT_THEMES.map((t) => ({ ...t, mode: "light" as const })),
].filter((t) => !BUILT_IN.includes(t.id));

describe("theme stylesheet", () => {
  it("has seven themes: four dark and three light", () => {
    expect(DARK_THEMES).toHaveLength(4);
    expect(LIGHT_THEMES).toHaveLength(3);
  });

  describe.each(themed)("$name ($mode)", (theme) => {
    const vars = cssVarsFor(theme.id);
    const slate = (s: number) => vars[`--color-slate-${s}`];
    const accent = (s: number) => vars[`--color-sky-${s}`];

    it("defines every grey and accent shade, plus the page background", () => {
      for (const s of STOPS) {
        expect(slate(s), `slate-${s}`).toMatch(/^#[0-9a-f]{6}$/i);
        expect(accent(s), `accent-${s}`).toMatch(/^#[0-9a-f]{6}$/i);
      }
      expect(vars["--app-bg"]).toMatch(/^#[0-9a-f]{6}$/i);
    });

    it("only applies in its own mode", () => {
      const selector =
        theme.mode === "dark"
          ? `html.dark[data-dark-theme="${theme.id}"]`
          : `html:not(.dark)[data-light-theme="${theme.id}"]`;
      expect(themesCss).toContain(selector);
    });

    it("gets steadily darker from shade 50 to 950", () => {
      for (const ramp of [slate, accent]) {
        const levels = STOPS.map((s) => luminance(ramp(s)));
        levels.forEach((level, i) => {
          if (i > 0) expect(level).toBeLessThan(levels[i - 1]);
        });
      }
    });

    it("keeps text readable", () => {
      const backgrounds =
        theme.mode === "dark"
          ? [slate(900), slate(950)]
          : ["#ffffff", slate(50), slate(100), vars["--app-bg"]];
      for (const bg of backgrounds) {
        if (theme.mode === "dark") {
          expect(contrast(slate(100), bg), "main text").toBeGreaterThanOrEqual(
            7,
          );
          expect(contrast(slate(300), bg), "body text").toBeGreaterThanOrEqual(
            4.5,
          );
          expect(
            contrast(slate(400), bg),
            "secondary text",
          ).toBeGreaterThanOrEqual(4.5);
          expect(contrast(accent(400), bg), "links").toBeGreaterThanOrEqual(
            4.5,
          );
        } else {
          expect(contrast(slate(900), bg), "main text").toBeGreaterThanOrEqual(
            7,
          );
          expect(contrast(slate(600), bg), "body text").toBeGreaterThanOrEqual(
            4.5,
          );
          expect(
            contrast(slate(500), bg),
            "secondary text",
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
      if (theme.mode === "light") {
        expect(
          contrast(accent(600), "#ffffff"),
          "links",
        ).toBeGreaterThanOrEqual(4.5);
      }
      expect(
        contrast("#ffffff", accent(600)),
        "button text",
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrast("#ffffff", accent(700)),
        "button hover text",
      ).toBeGreaterThanOrEqual(4.5);
    });

    it("matches its preview card on the Settings page", () => {
      const preview = [...DARK_THEMES, ...LIGHT_THEMES].find(
        (t) => t.id === theme.id,
      )!.swatch;
      expect(preview.page).toBe(vars["--app-bg"]);
      expect(preview.button).toBe(accent(600));
      expect(preview.panel).toBe(
        theme.mode === "dark" ? slate(900) : "#ffffff",
      );
      expect(preview.text).toBe(
        theme.mode === "dark" ? slate(100) : slate(900),
      );
    });
  });
});

describe("normalizeAppearance", () => {
  it("falls back to safe defaults", () => {
    expect(normalizeAppearance(null, "light")).toEqual({
      mode: "light",
      darkTheme: "navy",
      lightTheme: "cool",
    });
    for (const junk of [undefined, 5, "x", [], true]) {
      expect(normalizeAppearance(junk, "dark").mode).toBe("dark");
    }
  });

  it("keeps valid choices and ignores unknown names", () => {
    expect(
      normalizeAppearance(
        { mode: "dark", darkTheme: "tokyo", lightTheme: "paper" },
        "light",
      ),
    ).toEqual({ mode: "dark", darkTheme: "tokyo", lightTheme: "paper" });
    expect(normalizeAppearance({ darkTheme: "hacker" }, "dark").darkTheme).toBe(
      "navy",
    );
    expect(normalizeAppearance({ darkTheme: "paper" }, "dark").darkTheme).toBe(
      "navy",
    );
  });
});

describe("page-load script in index.html", () => {
  const script = /<script>([\s\S]*?)<\/script>/.exec(indexHtml)![1];

  function run(saved: Record<string, string>, darkComputer = false) {
    for (const [key, value] of Object.entries(saved))
      localStorage.setItem(key, value);
    window.matchMedia = (() => ({
      matches: darkComputer,
    })) as unknown as typeof window.matchMedia;
    new Function(script)();
    const root = document.documentElement;
    return {
      dark: root.classList.contains("dark"),
      darkTheme: root.dataset.darkTheme,
      lightTheme: root.dataset.lightTheme,
    };
  }

  it("knows the same theme names as the app", () => {
    const names = (label: string) =>
      /\[([^\]]*)\]/
        .exec(new RegExp(`${label} = \\[[^\\]]*\\]`).exec(script)![0])![1]
        .replace(/["\s]/g, "")
        .split(",")
        .sort();
    expect(names("darkThemes")).toEqual(DARK_THEMES.map((t) => t.id).sort());
    expect(names("lightThemes")).toEqual(LIGHT_THEMES.map((t) => t.id).sort());
  });

  it("uses defaults on a first visit and follows the computer's own setting", () => {
    expect(run({})).toEqual({
      dark: false,
      darkTheme: "navy",
      lightTheme: "cool",
    });
  });

  it("goes dark on a dark computer, but a saved choice wins", () => {
    expect(run({}, true).dark).toBe(true);
    expect(
      run({ "devdesk-appearance": JSON.stringify({ mode: "light" }) }, true)
        .dark,
    ).toBe(false);
  });

  it("carries over the mode saved by the old version", () => {
    expect(run({ "devdesk-theme": "dark" }).dark).toBe(true);
  });

  it("applies a saved theme", () => {
    const saved = JSON.stringify({
      mode: "dark",
      darkTheme: "mocha",
      lightTheme: "mist",
    });
    expect(run({ "devdesk-appearance": saved })).toEqual({
      dark: true,
      darkTheme: "mocha",
      lightTheme: "mist",
    });
  });

  it.each([
    "{not json",
    '"just a string"',
    "null",
    JSON.stringify({ darkTheme: "<script>", lightTheme: "../x" }),
  ])("survives awkward saved data: %s", (bad) => {
    const result = run({ "devdesk-appearance": bad });
    expect(result.darkTheme).toBe("navy");
    expect(result.lightTheme).toBe("cool");
  });
});
