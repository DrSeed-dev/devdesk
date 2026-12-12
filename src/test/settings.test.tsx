import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderApp } from "./renderApp";

const root = () => document.documentElement;
const card = (name: RegExp) => screen.getByRole("button", { name });

describe("Settings and themes", () => {
  it("shows seven themes", () => {
    renderApp("/settings");
    expect(
      screen
        .getByRole("group", { name: "Dark themes" })
        .querySelectorAll("button"),
    ).toHaveLength(4);
    expect(
      screen
        .getByRole("group", { name: "Light themes" })
        .querySelectorAll("button"),
    ).toHaveLength(3);
  });

  it("choosing a dark theme switches to dark mode and applies it", () => {
    renderApp("/settings");
    fireEvent.click(card(/Tokyo Night/));
    expect(root()).toHaveClass("dark");
    expect(root().dataset.darkTheme).toBe("tokyo");
    expect(card(/Tokyo Night/)).toHaveAttribute("aria-pressed", "true");
    expect(
      JSON.parse(localStorage.getItem("devdesk-appearance")!).darkTheme,
    ).toBe("tokyo");
  });

  it("remembers the other mode's theme while you switch", () => {
    renderApp("/settings");
    fireEvent.click(card(/Catppuccin Mocha/));
    fireEvent.click(card(/Warm paper/));
    expect(root()).not.toHaveClass("dark");
    expect(root().dataset.lightTheme).toBe("paper");
    expect(root().dataset.darkTheme).toBe("mocha");

    fireEvent.click(
      screen.getByRole("button", { name: /Switch to dark mode/ }),
    );
    expect(root()).toHaveClass("dark");
    expect(root().dataset.darkTheme).toBe("mocha");
  });

  it("Reset themes goes back to the originals", () => {
    renderApp("/settings");
    fireEvent.click(card(/Ember/));
    fireEvent.click(screen.getByRole("button", { name: "Reset themes" }));
    expect(root().dataset.darkTheme).toBe("navy");
    expect(root().dataset.lightTheme).toBe("cool");
  });

  it("applies saved themes when the app starts", () => {
    const saved = JSON.stringify({
      mode: "dark",
      darkTheme: "ember",
      lightTheme: "mist",
    });
    renderApp("/settings", { "devdesk-appearance": saved });
    expect(root()).toHaveClass("dark");
    expect(card(/Ember/)).toHaveAttribute("aria-pressed", "true");
    expect(card(/Cool mist/)).toHaveAttribute("aria-pressed", "true");
  });

  it("carries over the mode saved by the older version", () => {
    renderApp("/", { "devdesk-theme": "dark" });
    expect(root()).toHaveClass("dark");
  });

  it("ignores unknown theme names in saved data", () => {
    const saved = JSON.stringify({
      mode: "light",
      darkTheme: "hacker",
      lightTheme: "<b>x</b>",
    });
    renderApp("/", { "devdesk-appearance": saved });
    expect(root().dataset.darkTheme).toBe("navy");
    expect(root().dataset.lightTheme).toBe("cool");
  });
});
