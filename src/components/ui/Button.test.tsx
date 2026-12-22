import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  appSources,
  classNameOf,
  openingTags,
  SIZE_CLASS,
} from "../../test/sourceScan";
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
// text size or corners through className is the bug the size setting fixed:
// the base size wins in the stylesheet and the override silently does
// nothing. This test fails if anyone adds one again.
describe("no Button resizes itself through className", () => {
  it("scans the real source files", () => {
    const files = appSources().filter(([, source]) =>
      source.includes("<" + "Button"),
    );
    const total = files.reduce(
      (sum, [, source]) => sum + openingTags(source, "Button").length,
      0,
    );
    expect(files.length).toBeGreaterThan(8);
    expect(total).toBeGreaterThan(20);
  });

  it("finds no offenders", () => {
    const offenders: string[] = [];

    for (const [file, source] of appSources()) {
      for (const tag of openingTags(source, "Button")) {
        const classes = classNameOf(tag);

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
    const [tag] = openingTags(bad + "Hi</" + "Button>", "Button");
    expect(classNameOf(tag)).toBe("px-2 py-1");
    expect(SIZE_CLASS.test("px-2 py-1")).toBe(true);
    expect(SIZE_CLASS.test("mt-3 self-start inline-flex")).toBe(false);
  });
});
