import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ErrorBoundary from "../components/ErrorBoundary";
import Panel from "../components/ui/Panel";
import { renderApp } from "./renderApp";

const tasks = () => within(screen.getByRole("region", { name: "Tasks" }));

describe("damaged saved data", () => {
  it("starts even when a list was saved as the wrong kind of thing", () => {
    renderApp("/", { "devdesk-todos": '{"oops":true}' });
    expect(tasks().getByText(/No tasks yet/)).toBeInTheDocument();
    expect(localStorage.getItem("devdesk-todos.invalid-backup")).toBe(
      '{"oops":true}',
    );
  });

  it("starts when the saved text is not even valid JSON, and keeps a copy", () => {
    renderApp("/", { "devdesk-todos": "{broken json" });
    expect(tasks().getByText(/No tasks yet/)).toBeInTheDocument();
    expect(localStorage.getItem("devdesk-todos.invalid-backup")).toBe(
      "{broken json",
    );
  });

  it("keeps the good note among broken entries", () => {
    const notes =
      '[null,{"id":"n1","content":"keep me","createdAt":"2026-01-01T00:00:00Z"},5]';
    renderApp("/", { "devdesk-notes": notes });
    expect(screen.getByText("keep me")).toBeInTheDocument();
    expect(screen.getByText("1 saved")).toBeInTheDocument();
  });

  it("drops a broken contact and refuses an unsafe link", () => {
    const contacts = JSON.stringify([
      { id: 1 },
      { id: "c1", name: "Ada Obi", role: "Mentor", note: "", linkedinUrl: "" },
      {
        id: "c2",
        name: "Eve",
        role: "Other",
        note: "",
        linkedinUrl: "javascript:alert(1)",
      },
    ]);
    renderApp("/", { "devdesk-contacts": contacts });
    expect(screen.getByText("Ada Obi")).toBeInTheDocument();
    expect(screen.queryByText("Eve")).not.toBeInTheDocument();
  });

  it("falls back to the default when the saved city is not text", () => {
    renderApp("/", { "devdesk-weather-city": "5" });
    expect(screen.getAllByText("Lagos").length).toBeGreaterThan(0);
  });

  it("leaves healthy data alone", () => {
    renderApp("/", {
      "devdesk-todos": '[{"id":"t1","title":"Ship it","isCompleted":false}]',
    });
    expect(tasks().getByText("Ship it")).toBeInTheDocument();
    expect(localStorage.getItem("devdesk-todos.invalid-backup")).toBeNull();
  });

  it("copes with storage that refuses to be read", () => {
    const original = Storage.prototype.getItem;
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(function (
      this: Storage,
      key: string,
    ) {
      if (key.startsWith("devdesk-todos"))
        throw new DOMException("blocked", "SecurityError");
      return original.call(this, key);
    });
    renderApp();
    expect(tasks().getByText(/No tasks yet/)).toBeInTheDocument();
  });
});

describe("storage that refuses to save", () => {
  it("keeps the task on screen and warns you", () => {
    const original = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (
      this: Storage,
      key: string,
      value: string,
    ) {
      if (key === "devdesk-todos")
        throw new DOMException("full", "QuotaExceededError");
      return original.call(this, key, value);
    });
    renderApp();
    expect(screen.queryByText(/couldn't save/)).not.toBeInTheDocument();

    fireEvent.change(tasks().getByPlaceholderText("Add a task..."), {
      target: { value: "Buy milk" },
    });
    fireEvent.click(tasks().getByRole("button", { name: "Add" }));

    expect(tasks().getByText("Buy milk")).toBeInTheDocument();
    expect(
      screen.getByText(/couldn't save your latest change/),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText(/couldn't save/)).not.toBeInTheDocument();
  });

  it("saves normally and shows no warning when storage works", () => {
    renderApp();
    fireEvent.change(tasks().getByPlaceholderText("Add a task..."), {
      target: { value: "Plan M2" },
    });
    fireEvent.click(tasks().getByRole("button", { name: "Add" }));
    expect(tasks().getByText("Plan M2")).toBeInTheDocument();
    expect(screen.getByText("1 open")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("devdesk-todos")!)).toHaveLength(1);
    expect(screen.queryByText(/couldn't save/)).not.toBeInTheDocument();
  });
});

describe("error boundaries", () => {
  function Boom({ broken }: { broken: boolean }) {
    if (broken) throw new Error("boom");
    return <p>healthy content</p>;
  }
  const Icon = () => null;

  it("a crashing panel shows a calm message while its neighbour keeps working", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { rerender } = render(
      <div>
        <Panel title="Broken" icon={Icon}>
          <Boom broken />
        </Panel>
        <Panel title="Fine" icon={Icon}>
          <p>sibling is fine</p>
        </Panel>
      </div>,
    );
    expect(screen.getByText("This panel hit a problem.")).toBeInTheDocument();
    expect(screen.getByText("sibling is fine")).toBeInTheDocument();

    rerender(
      <div>
        <Panel title="Broken" icon={Icon}>
          <Boom broken={false} />
        </Panel>
        <Panel title="Fine" icon={Icon}>
          <p>sibling is fine</p>
        </Panel>
      </div>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.getByText("healthy content")).toBeInTheDocument();
  });

  it("a crash outside any panel shows the full-page message", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ErrorBoundary variant="page">
        <Boom broken />
      </ErrorBoundary>,
    );
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Reload DevDesk" }),
    ).toBeInTheDocument();
  });
});
