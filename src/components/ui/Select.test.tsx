import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Select from "./Select";

const options = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma" },
];

function setup() {
  const onChange = vi.fn();
  render(
    <Select label="Letter" value="a" options={options} onChange={onChange} />,
  );
  return { onChange, box: screen.getByRole("combobox", { name: "Letter" }) };
}

describe("Select", () => {
  it("shows the current choice and opens a list of options", () => {
    const { box } = setup();
    expect(box).toHaveTextContent("Alpha");
    fireEvent.click(box);
    expect(screen.getAllByRole("option")).toHaveLength(3);
    expect(box).toHaveAttribute("aria-expanded", "true");
  });

  it("picks an option with the mouse", () => {
    const { box, onChange } = setup();
    fireEvent.click(box);
    fireEvent.click(screen.getByRole("option", { name: "Gamma" }));
    expect(onChange).toHaveBeenCalledWith("c");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("picks an option with the arrow keys and Enter", () => {
    const { box, onChange } = setup();
    fireEvent.keyDown(box, { key: "ArrowDown" });
    fireEvent.keyDown(box, { key: "ArrowDown" });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("b");
  });

  it("closes with Escape and when you click elsewhere", () => {
    const { box } = setup();
    fireEvent.click(box);
    fireEvent.keyDown(box, { key: "Escape" });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    fireEvent.click(box);
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});
