// The look of every text field in DevDesk (Input, Textarea and Select) lives
// here, in one place.
//
// Each look is built from separate pieces and ONE of them is chosen, never two
// that set the same thing. Stacking "border-slate-300" and "border-rose-400"
// on one element would let the stylesheet's order decide the winner, which is
// the same trap the Button fix avoided.

const NORMAL_COLORS =
  "border-slate-300 focus:border-sky-500 focus:ring-sky-100 dark:border-slate-700 dark:focus:border-sky-400 dark:focus:ring-sky-950";

const INVALID_COLORS =
  "border-rose-400 focus:border-rose-500 focus:ring-rose-100 dark:border-rose-500 dark:focus:border-rose-400 dark:focus:ring-rose-950";

const NORMAL_SURFACE = "bg-white dark:bg-slate-950";
const READ_ONLY_SURFACE = "bg-slate-50 dark:bg-slate-900";

type FieldStyleOptions = {
  invalid?: boolean;
  readOnly?: boolean;
};

// Everything shared by a text field, except its width and its text size,
// which each component sets for itself.
export function fieldClasses({
  invalid = false,
  readOnly = false,
}: FieldStyleOptions = {}) {
  const surface = readOnly ? READ_ONLY_SURFACE : NORMAL_SURFACE;
  const colors = invalid ? INVALID_COLORS : NORMAL_COLORS;

  return `rounded-xl border px-3 py-2 text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 dark:text-slate-100 ${surface} ${colors}`;
}

export const LABEL_CLASS =
  "mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300";
