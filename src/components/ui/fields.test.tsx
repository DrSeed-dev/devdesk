import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  appSources,
  classNameOf,
  openingTags,
  SIZE_CLASS,
} from "../../test/sourceScan";
import { renderApp } from "../../test/renderApp";
import Input from "./Input";
import Textarea from "./Textarea";

describe("Input", () => {
  it("fills its space by default and has the normal look", () => {
    render(<Input aria-label="Name" />);
    const box = screen.getByLabelText("Name");
    expect(box).toHaveClass(
      "w-full",
      "text-sm",
      "border-slate-300",
      "bg-white",
    );
    expect(box).not.toHaveAttribute("aria-invalid");
  });

  it("can keep its natural width", () => {
    render(<Input aria-label="Time" fit="content" />);
    expect(screen.getByLabelText("Time")).not.toHaveClass("w-full");
  });

  it("shows the red look, and only the red look, when invalid", () => {
    render(<Input aria-label="Link" invalid />);
    const box = screen.getByLabelText("Link");
    expect(box).toHaveAttribute("aria-invalid", "true");
    expect(box).toHaveClass("border-rose-400");
    expect(box).not.toHaveClass("border-slate-300");
  });

  it("looks different when read-only", () => {
    render(<Input aria-label="Result" readOnly />);
    const box = screen.getByLabelText("Result");
    expect(box).toHaveClass("bg-slate-50");
    expect(box).not.toHaveClass("bg-white");
  });

  it("supports a code font and passes normal attributes through", () => {
    render(
      <Input
        aria-label="Pattern"
        mono
        placeholder="(a+)"
        className="min-w-0 flex-1"
      />,
    );
    const box = screen.getByLabelText("Pattern");
    expect(box).toHaveClass("font-mono", "min-w-0", "flex-1");
    expect(box).toHaveAttribute("placeholder", "(a+)");
  });
});

describe("Textarea", () => {
  it("can be resized taller by default, or not at all", () => {
    render(
      <>
        <Textarea aria-label="Free" />
        <Textarea aria-label="Fixed" resize="none" />
      </>,
    );
    expect(screen.getByLabelText("Free")).toHaveClass("resize-y");
    expect(screen.getByLabelText("Fixed")).toHaveClass("resize-none");
    expect(screen.getByLabelText("Fixed")).not.toHaveClass("resize-y");
  });

  it("uses a smaller code font in mono mode, never both sizes", () => {
    render(<Textarea aria-label="Code" mono />);
    const box = screen.getByLabelText("Code");
    expect(box).toHaveClass("font-mono", "text-xs");
    expect(box).not.toHaveClass("text-sm");
  });

  it("shows the invalid look and updates as you type", () => {
    render(<Textarea aria-label="Note" invalid defaultValue="x" />);
    fireEvent.change(screen.getByLabelText("Note"), { target: { value: "y" } });
    expect(screen.getByLabelText("Note")).toHaveValue("y");
    expect(screen.getByLabelText("Note")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });
});

// Guards for the whole codebase, so the shared look stays shared.
describe("text boxes in the app", () => {
  it("nobody hand-writes the field look: it lives only in fieldStyles.ts", () => {
    const offenders = appSources()
      .filter(
        ([file, source]) =>
          !file.endsWith("fieldStyles.ts") &&
          source.includes("placeholder:text-slate-400"),
      )
      .map(([file]) => file);
    expect(offenders).toEqual([]);
  });

  it("every Input and Textarea uses props for its look, className only for layout", () => {
    const offenders: string[] = [];
    const LOOK =
      /(^|\s)(border|bg)(-\S+)?(\s|$)|text-(slate|sky|rose|white|black)/;

    for (const [file, source] of appSources()) {
      for (const name of ["Input", "Textarea"]) {
        for (const tag of openingTags(source, name)) {
          const classes = classNameOf(tag);
          if (SIZE_CLASS.test(classes) || LOOK.test(classes)) {
            offenders.push(`${file}: <${name} className="${classes}">`);
          }
        }
      }
    }

    expect(offenders).toEqual([]);
  });

  it("every plain text box is an Input or Textarea (only checkboxes, sliders and file pickers stay native)", () => {
    const offenders: string[] = [];

    for (const [file, source] of appSources()) {
      // Only screens can contain a text box. The two components themselves are
      // the one place a real <input> and <textarea> belong.
      const isScreen =
        file.endsWith(".tsx") && !/\/ui\/(Input|Textarea)\.tsx$/.test(file);
      if (!isScreen) continue;

      for (const name of ["input", "textarea"]) {
        for (const tag of openingTags(source, name)) {
          const isSpecial = /type="(checkbox|range|file)"/.test(tag);
          if (!isSpecial) offenders.push(`${file}: ${tag.slice(0, 60)}`);
        }
      }
    }

    expect(offenders).toEqual([]);
  });

  it("scans a meaningful number of files", () => {
    const count = appSources().filter(([, source]) =>
      /<(Input|Textarea)\b/.test(source),
    ).length;
    expect(count).toBeGreaterThan(8);
  });
});

describe("red look appears with the error message", () => {
  it("JSON tool", () => {
    renderApp("/tools/json");
    const input = screen.getByLabelText("Input");
    fireEvent.change(input, { target: { value: '{"a":1}' } });
    expect(input).not.toHaveAttribute("aria-invalid");
    fireEvent.change(input, { target: { value: '{"a":1,}' } });
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("Regex tool", () => {
    renderApp("/tools/regex");
    const pattern = screen.getByLabelText("Pattern");
    fireEvent.change(pattern, { target: { value: "(" } });
    expect(pattern).toHaveAttribute("aria-invalid", "true");
    fireEvent.change(pattern, { target: { value: "a+" } });
    expect(pattern).not.toHaveAttribute("aria-invalid");
  });

  it("LinkedIn link in People, linked to its message and cleared by editing", () => {
    renderApp();
    fireEvent.change(screen.getByLabelText("Name"), {
      target: { value: "Ada" },
    });
    const link = screen.getByLabelText("LinkedIn link");
    fireEvent.change(link, { target: { value: "https://evil.com/in/ada" } });
    fireEvent.click(
      within(screen.getByRole("region", { name: "People" })).getByRole(
        "button",
        { name: "Add" },
      ),
    );
    expect(link).toHaveAttribute("aria-invalid", "true");
    const messageId = link.getAttribute("aria-describedby")!;
    expect(document.getElementById(messageId)).toHaveTextContent(
      "Use a linkedin.com profile link.",
    );
    fireEvent.change(link, { target: { value: "linkedin.com/in/ada" } });
    expect(link).not.toHaveAttribute("aria-invalid");
  });
});
