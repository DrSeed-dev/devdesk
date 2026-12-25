import { fireEvent, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderApp } from "./renderApp";

describe("skip link", () => {
  it("is the first thing a keyboard user reaches and points at the page content", () => {
    renderApp();
    const firstStop = document.querySelector("a[href], button") as HTMLElement;
    expect(firstStop).toHaveTextContent("Skip to main content");
    expect(firstStop).toHaveAttribute("href", "#main-content");
  });

  it("lands on the main area, which can receive focus", () => {
    renderApp();
    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "main-content");
    expect(main).toHaveAttribute("tabindex", "-1");
  });
});

describe("dialogs inside the real app", () => {
  it("a note opens with the cursor in its text, and focus returns to the note on close", () => {
    const note = {
      id: "n1",
      content: "Remember me",
      createdAt: "2026-01-01T00:00:00Z",
    };
    renderApp("/", { "devdesk-notes": JSON.stringify([note]) });

    const row = screen.getByRole("button", { name: /Remember me/ });
    row.focus();
    fireEvent.click(row);

    const dialog = screen.getByRole("dialog", { name: "Note" });
    expect(within(dialog).getByRole("textbox")).toHaveFocus();

    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(row).toHaveFocus();
  });

  it("a contact opens with the cursor in the name field", () => {
    const contact = {
      id: "c1",
      name: "Ada Obi",
      role: "Mentor",
      note: "",
      linkedinUrl: "",
    };
    renderApp("/", { "devdesk-contacts": JSON.stringify([contact]) });
    fireEvent.click(screen.getByRole("button", { name: "Open Ada Obi" }));
    expect(
      screen.getByLabelText("Name", { selector: "#contact-edit-name" }),
    ).toHaveFocus();
  });

  it("the backup dialog opens, traps Tab and closes with Escape", () => {
    renderApp();
    const opener = screen.getByRole("button", { name: "Backup and restore" });
    opener.focus();
    fireEvent.click(opener);

    const dialog = screen.getByRole("dialog", { name: "Backup and restore" });
    expect(
      within(dialog).getByRole("button", { name: "Download backup" }),
    ).toHaveFocus();

    const last = within(dialog).getByRole("button", {
      name: "Choose backup file",
    });
    last.focus();
    fireEvent.keyDown(last, { key: "Tab" });
    expect(within(dialog).getByRole("button", { name: "Close" })).toHaveFocus();

    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(opener).toHaveFocus();
  });
});
