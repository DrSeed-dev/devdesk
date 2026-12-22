// Helpers for tests that read DevDesk's own source code, to guard rules that a
// normal test can't see (for example "no text box styles itself by hand").

const raw = import.meta.glob(["/src/**/*.ts", "/src/**/*.tsx"], {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

// Every source file of the app itself: no tests and no test helpers.
export function appSources(): [string, string][] {
  return Object.entries(raw).filter(
    ([name]) => !name.includes(".test.") && !name.startsWith("/src/test/"),
  );
}

// Returns the opening tag of every <name ...> in a file, such as
// <Button type="button" onClick={() => go()}>. It skips ">" inside braces and
// quotes, so arrow functions inside the tag do not end it early.
export function openingTags(source: string, name: string): string[] {
  const tags: string[] = [];
  const start = "<" + name;
  let index = source.indexOf(start);

  while (index !== -1) {
    const next = source[index + start.length];

    // Skip longer names that merely start the same, like ButtonGroup.
    if (next === " " || next === "\n" || next === ">" || next === "/") {
      let depth = 0;
      let quote: string | null = null;
      let end = index;

      for (; end < source.length; end++) {
        const character = source[end];

        if (quote) {
          if (character === quote) quote = null;
          continue;
        }

        if (character === '"' || character === "'" || character === "`") {
          quote = character;
        } else if (character === "{") {
          depth++;
        } else if (character === "}") {
          depth--;
        } else if (
          character === ">" &&
          depth === 0 &&
          source[end - 1] !== "="
        ) {
          break;
        }
      }

      tags.push(source.slice(index, end + 1));
    }

    index = source.indexOf(start, index + 1);
  }

  return tags;
}

// The text of a tag's className, when it is a plain string or a simple template.
export function classNameOf(tag: string): string {
  const match = /className=(?:"([^"]*)"|\{`([^`]*)`\})/.exec(tag);

  return match?.[1] ?? match?.[2] ?? "";
}

// Classes that set a component's own size or corners.
export const SIZE_CLASS =
  /(^|\s)(p|px|py|pt|pb|pl|pr)-\S+|(^|\s)text-(xs|sm|base|lg|xl)(\s|$)|(^|\s)rounded(-\S+)?(\s|$)/;
