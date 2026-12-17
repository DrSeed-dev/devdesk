import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Button from "./Button";

describe("Button sizes", () => {
  it("is the normal size unless told otherwise", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button")).toHaveClass(
      "px-4",
      "py-2",
      "text-sm",
      "rounded-xl",
    );
  });

  it("has a compact size that really is smaller", () => {
    render(<Button size="sm">Delete</Button>);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("px-3", "py-1", "text-xs", "rounded-lg");
    expect(button).not.toHaveClass("px-4");
    expect(button).not.toHaveClass("py-2");
  });

  it("has a square size for icon-only buttons", () => {
    render(
      <Button size="icon" aria-label="Close">
        x
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Close" });
    expect(button).toHaveClass("p-2");
    expect(button).not.toHaveClass("px-4");
  });

  it("still accepts className for layout", () => {
    render(<Button className="mt-3 self-start">Add</Button>);
    expect(screen.getByRole("button")).toHaveClass("mt-3", "self-start");
  });

  it("keeps its variants", () => {
    render(
      <>
        <Button>Primary</Button>
        <Button variant="danger">Danger</Button>
        <Button variant="ghost">Ghost</Button>
      </>,
    );
    expect(screen.getByRole("button", { name: "Primary" })).toHaveClass(
      "bg-sky-600",
    );
    expect(screen.getByRole("button", { name: "Danger" })).toHaveClass(
      "text-rose-600",
    );
    expect(screen.getByRole("button", { name: "Ghost" })).toHaveClass("border");
  });
});

// A guard for the whole codebase. A Button that tries to set its own padding,
// text size or corners through className is the bug this milestone fixed:
// the base size wins in the stylesheet and the override silently does
// nothing. This test fails if anyone adds one again.
const sources = import.meta.glob("/src/**/*.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

// Returns the opening tag of every Button, like: <Button type="button" ...>
function buttonOpeningTags(source: string): string[] {
  const tags: string[] = [];
  const start = "<" + "Button";
  let index = source.indexOf(start);

  while (index !== -1) {
    const next = source[index + start.length];

    // Skip names that merely start with "Button", like ButtonGroup.
    if (next === " " || next === "\n" || next === ">") {
      let depth = 0;
      let quote: string | null = null;
      let end = index;

      for (; end < source.length; end++) {
        const character = source[end];

        if (quote) {
          if (character === quote) quote = null;
          continue;
        }

        if (character === '"' || character === "'" || character === "`") {
          quote = character;
        } else if (character === "{") {
          depth++;
        } else if (character === "}") {
          depth--;
        } else if (
          character === ">" &&
          depth === 0 &&
          source[end - 1] !== "="
        ) {
          break;
        }
      }

      tags.push(source.slice(index, end + 1));
    }

    index = source.indexOf(start, index + 1);
  }

  return tags;
}

const SIZE_CLASS =
  /(^|\s)(p|px|py|pt|pb|pl|pr)-\S+|(^|\s)text-(xs|sm|base|lg|xl)(\s|$)|(^|\s)rounded(-\S+)?(\s|$)/;

describe("no Button resizes itself through className", () => {
  it("scans the real source files", () => {
    const files = Object.keys(sources).filter(
      (name) => !name.endsWith(".test.tsx"),
    );
    const total = files.reduce(
      (sum, name) => sum + buttonOpeningTags(sources[name]).length,
      0,
    );
    expect(files.length).toBeGreaterThan(20);
    expect(total).toBeGreaterThan(20);
  });

  it("finds no offenders", () => {
    const offenders: string[] = [];

    for (const [file, source] of Object.entries(sources)) {
      if (file.endsWith(".test.tsx")) continue;

      for (const tag of buttonOpeningTags(source)) {
        const match = /className=(?:"([^"]*)"|\{`([^`]*)`\})/.exec(tag);
        const classes = match?.[1] ?? match?.[2] ?? "";

        if (SIZE_CLASS.test(classes)) {
          offenders.push(`${file}: className="${classes}"`);
        }
      }
    }

    expect(offenders).toEqual([]);
  });

  it("would notice an offender (the scanner itself works)", () => {
    const bad =
      "<" + 'Button type="button" className="px-2 py-1" onClick={() => go()}>';
    const [tag] = buttonOpeningTags(bad + "Hi</" + "Button>");
    expect(tag).toContain("px-2");
    expect(SIZE_CLASS.test("px-2 py-1")).toBe(true);
    expect(SIZE_CLASS.test("mt-3 self-start inline-flex")).toBe(false);
  });
});
