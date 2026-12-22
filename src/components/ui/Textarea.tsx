import type { TextareaHTMLAttributes } from "react";
import { fieldClasses } from "./fieldStyles";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  // Shows the red "something is wrong" look and tells screen readers too.
  invalid?: boolean;
  // A small code-style font, for JSON, tokens and other technical text.
  mono?: boolean;
  // Whether the person can drag the corner to make it taller.
  resize?: "vertical" | "none";
};

// A multi-line text box. Like Input, its look is chosen with props, and
// className is for layout only.
function Textarea({
  invalid = false,
  mono = false,
  resize = "vertical",
  className = "",
  ...props
}: TextareaProps) {
  const look = fieldClasses({ invalid, readOnly: props.readOnly });
  const text = mono ? "font-mono text-xs leading-5" : "text-sm";
  const resizing = resize === "none" ? "resize-none" : "resize-y";

  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={`${look} ${text} ${resizing} w-full ${className}`}
      {...props}
    />
  );
}

export default Textarea;
