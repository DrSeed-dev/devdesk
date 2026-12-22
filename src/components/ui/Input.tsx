import type { InputHTMLAttributes } from "react";
import { fieldClasses } from "./fieldStyles";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  // Shows the red "something is wrong" look and tells screen readers too.
  invalid?: boolean;
  // A code-style font, for things like patterns and timestamps.
  mono?: boolean;
  // "full" fills the space it is given. "content" keeps the natural width.
  fit?: "full" | "content";
};

// A single-line text box. Choose its look with props (invalid, mono, fit),
// not with className. className is for layout only, like "min-w-0 flex-1".
function Input({
  invalid = false,
  mono = false,
  fit = "full",
  className = "",
  ...props
}: InputProps) {
  const look = fieldClasses({ invalid, readOnly: props.readOnly });

  return (
    <input
      aria-invalid={invalid || undefined}
      className={`${look} text-sm ${mono ? "font-mono" : ""} ${fit === "full" ? "w-full" : ""} ${className}`}
      {...props}
    />
  );
}

export default Input;
