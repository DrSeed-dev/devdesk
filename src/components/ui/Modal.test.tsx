import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Modal from "./Modal";

function WithOpener({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>
      {open ? (
        <Modal title="Edit thing" onClose={() => setOpen(false)}>
          {children}
        </Modal>
      ) : null}
    </>
  );
}

const fields = (
  <>
    <input aria-label="First" />
    <button>Second</button>
  </>
);

describe("Modal focus", () => {
  it("moves focus to the first field when it opens", () => {
    render(
      <Modal title="T" onClose={() => {}}>
        {fields}
      </Modal>,
    );
    expect(screen.getByLabelText("First")).toHaveFocus();
  });

  it("leaves focus alone when a field already asked for it", () => {
    render(
      <Modal title="T" onClose={() => {}}>
        <input aria-label="First" />
        <textarea aria-label="Note" autoFocus />
      </Modal>,
    );
    expect(screen.getByLabelText("Note")).toHaveFocus();
  });

  it("falls back to the Close button when there is nothing to type in", () => {
    render(
      <Modal title="T" onClose={() => {}}>
        <p>Just text</p>
      </Modal>,
    );
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
  });

  it("keeps Tab inside the dialog, wrapping from the last item to the first", () => {
    render(
      <Modal title="T" onClose={() => {}}>
        {fields}
      </Modal>,
    );
    const last = screen.getByRole("button", { name: "Second" });
    last.focus();
    fireEvent.keyDown(last, { key: "Tab" });
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
  });

  it("keeps Shift+Tab inside too, wrapping from the first item to the last", () => {
    render(
      <Modal title="T" onClose={() => {}}>
        {fields}
      </Modal>,
    );
    const first = screen.getByRole("button", { name: "Close" });
    first.focus();
    fireEvent.keyDown(first, { key: "Tab", shiftKey: true });
    expect(screen.getByRole("button", { name: "Second" })).toHaveFocus();
  });

  it("does not interfere with Tab in the middle of the dialog", () => {
    render(
      <Modal title="T" onClose={() => {}}>
        {fields}
      </Modal>,
    );
    const middle = screen.getByLabelText("First");
    middle.focus();
    const notCancelled = fireEvent.keyDown(middle, { key: "Tab" });
    expect(notCancelled).toBe(true);
  });

  it("gives focus back to the button that opened it", () => {
    render(<WithOpener>{fields}</WithOpener>);
    const opener = screen.getByRole("button", { name: "Open" });
    opener.focus();
    fireEvent.click(opener);
    expect(screen.getByLabelText("First")).toHaveFocus();

    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });
});

describe("Modal behaviour", () => {
  it("is labelled by its title", () => {
    render(
      <Modal title="Edit thing" onClose={() => {}}>
        {fields}
      </Modal>,
    );
    expect(
      screen.getByRole("dialog", { name: "Edit thing" }),
    ).toBeInTheDocument();
  });

  it("closes on Escape and on a click outside the box", () => {
    const onClose = vi.fn();
    const { baseElement } = render(
      <Modal title="T" onClose={onClose}>
        {fields}
      </Modal>,
    );
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);

    const backdrop = baseElement.querySelector(
      '[aria-hidden="true"].absolute',
    ) as HTMLElement;
    fireEvent.click(backdrop);
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe("page behind the dialog", () => {
  const roots: HTMLElement[] = [];

  afterEach(() => {
    roots.forEach((root) => root.remove());
    roots.length = 0;
  });

  function appRoot() {
    const root = document.createElement("div");
    root.id = "root";
    document.body.appendChild(root);
    roots.push(root);
    return root;
  }

  it("is switched off while the dialog is open and back on afterwards", () => {
    const root = appRoot();
    render(<WithOpener>{fields}</WithOpener>, { container: root });
    expect(Boolean(root.inert)).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(root.inert).toBe(true);

    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(Boolean(root.inert)).toBe(false);
  });

  it("draws the dialog outside the app root, so it is not switched off with it", () => {
    const root = appRoot();
    render(<WithOpener>{fields}</WithOpener>, { container: root });
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByRole("dialog").closest("#root")).toBeNull();
  });
});
