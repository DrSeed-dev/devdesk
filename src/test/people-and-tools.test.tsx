import { fireEvent, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { toDateKey } from "../lib/followUp";
import { renderApp } from "./renderApp";

const people = () => within(screen.getByRole("region", { name: "People" }));

function addPerson(name: string, link = "") {
  fireEvent.change(people().getByLabelText("Name"), {
    target: { value: name },
  });
  fireEvent.change(people().getByLabelText("LinkedIn link"), {
    target: { value: link },
  });
  fireEvent.click(people().getByRole("button", { name: "Add" }));
}

describe("People", () => {
  it("refuses a link that is not LinkedIn", () => {
    renderApp();
    addPerson("Ada Obi", "https://evil.com/in/ada");
    expect(
      people().getByText("Use a linkedin.com profile link."),
    ).toBeInTheDocument();
    expect(people().queryByText("Ada Obi")).not.toBeInTheDocument();
  });

  it("adds a person and cleans their link", () => {
    renderApp();
    addPerson("Ada Obi", "linkedin.com/in/ada-obi?utm=x");
    expect(people().getByText("Ada Obi")).toBeInTheDocument();
    expect(
      people().getByRole("link", { name: /Ada Obi's LinkedIn/ }),
    ).toHaveAttribute("href", "https://www.linkedin.com/in/ada-obi");
    expect(people().getByText("AO")).toBeInTheDocument();
  });

  it("saves notes and a follow-up date, then flags it as overdue", () => {
    renderApp();
    addPerson("Ada Obi");
    fireEvent.click(people().getByRole("button", { name: "Open Ada Obi" }));

    const dialog = screen.getByRole("dialog");
    const message = within(dialog).getByLabelText(
      "Connection message",
    ) as HTMLTextAreaElement;
    expect(message.value).toMatch(/^Hi Ada,/);
    const yesterday = toDateKey(new Date(Date.now() - 86_400_000));
    fireEvent.change(within(dialog).getByLabelText("Follow up on"), {
      target: { value: yesterday },
    });
    fireEvent.change(within(dialog).getByLabelText("Notes"), {
      target: { value: "Met at the meetup" },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(people().getByText("Overdue 1d")).toBeInTheDocument();
    expect(screen.getByText("1 saved · 1 due")).toBeInTheDocument();
  });

  it("deletes a person and can bring them back with Undo", () => {
    renderApp();
    addPerson("Ada Obi");
    fireEvent.click(people().getByRole("button", { name: "Open Ada Obi" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete contact" }));
    expect(people().queryByText("Ada Obi")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(people().getByText("Ada Obi")).toBeInTheDocument();
  });

  it("pressing Escape on the role dropdown closes only the dropdown, not the dialog", () => {
    renderApp();
    addPerson("Ada Obi");
    fireEvent.click(people().getByRole("button", { name: "Open Ada Obi" }));
    const dialog = screen.getByRole("dialog");
    const role = within(dialog).getByRole("combobox", { name: "Role" });

    fireEvent.click(role);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    fireEvent.keyDown(role, { key: "Escape" });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});

describe("pages and developer tools", () => {
  it("opens Tools at the JSON formatter and lists all six tools", () => {
    renderApp("/tools");
    expect(window.location.pathname).toBe("/tools/json");
    expect(
      within(
        screen.getByRole("navigation", { name: "Developer tools" }),
      ).getAllByRole("link"),
    ).toHaveLength(6);
  });

  it("formats JSON and reports broken JSON", () => {
    renderApp("/tools/json");
    const input = screen.getByLabelText("Input");
    fireEvent.change(input, { target: { value: '{"b":1}' } });
    expect(screen.getByLabelText("Result")).toHaveValue('{\n  "b": 1\n}');

    fireEvent.change(input, { target: { value: '{"b":1,}' } });
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("moves between tools from the menu", () => {
    renderApp("/tools/json");
    fireEvent.click(screen.getByRole("link", { name: "Base64 and URL" }));
    expect(window.location.pathname).toBe("/tools/encode");
    fireEvent.change(screen.getByLabelText("Input"), {
      target: { value: "hello DevDesk" },
    });
    expect(screen.getByLabelText("Result")).toHaveValue("aGVsbG8gRGV2RGVzaw==");
  });

  it("sends an unknown tool address to the first tool, and shows a 404 page for unknown pages", () => {
    renderApp("/tools/does-not-exist");
    expect(window.location.pathname).toBe("/tools/json");
  });

  it("shows a 404 page for an unknown address", () => {
    renderApp("/nonsense");
    expect(screen.getByText("404")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to your desk" }),
    ).toBeInTheDocument();
  });

  it("opens a tool directly from its address", () => {
    renderApp("/tools/jwt");
    expect(screen.getByText(/Paste a JSON Web Token/)).toBeInTheDocument();
  });
});
