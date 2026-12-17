import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "danger" | "ghost";
type ButtonSize = "md" | "sm" | "icon";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

const baseStyles =
  "font-semibold transition active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-sky-600 text-white shadow-sm hover:bg-sky-700 focus:ring-sky-500",
  danger: "text-rose-600 hover:text-rose-700 focus:ring-rose-400",
  ghost:
    "border border-slate-300 text-slate-600 hover:bg-slate-50 focus:ring-sky-500 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800",
};

// Size is chosen with the "size" setting, never with className. Two classes
// that set the same thing (like px-2 and px-4) do not "win" by the order they
// are written. The stylesheet's own order decides, and it is easy to get
// wrong. One setting per size avoids the clash completely.
//
//   md    the normal button
//   sm    compact: small actions inside lists, toolbars and dialogs
//   icon  a square button that holds only an icon
const sizeStyles: Record<ButtonSize, string> = {
  md: "rounded-xl px-4 py-2 text-sm",
  sm: "rounded-lg px-3 py-1 text-xs",
  icon: "rounded-lg p-2 text-sm",
};

// className is still welcome for layout, such as "mt-3" or "self-start".
function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    />
  );
}

export default Button;
