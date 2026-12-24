export type Format = "bold" | "italic" | "heading" | "quote" | "list" | "numbers" | "code" | "link";

interface Selection {
  text: string;
  start: number;
  end: number;
}

const WRAPPERS: Partial<Record<Format, [string, string, string]>> = {
  bold: ["**", "**", "bold text"],
  italic: ["*", "*", "italic text"],
  code: ["`", "`", "code"],
  link: ["[", "](https://)", "link text"],
};

const PREFIXES: Partial<Record<Format, (index: number) => string>> = {
  heading: () => "## ",
  quote: () => "> ",
  list: () => "- ",
  numbers: (index) => `${index + 1}. `,
};

const wrap = (
  { text, start, end }: Selection,
  [before, after, sample]: [string, string, string],
) => {
  const content = text.slice(start, end) || sample;
  const from = start + before.length;

  return {
    text: text.slice(0, start) + before + content + after + text.slice(end),
    start: from,
    end: from + content.length,
  };
};

const prefixLines = ({ text, start, end }: Selection, getPrefix: (index: number) => string) => {
  const lineStart = text.lastIndexOf("\n", start - 1) + 1;
  const lines = text.slice(lineStart, end).split("\n");
  const active = lines.every((line, index) => line.startsWith(getPrefix(index)));

  const changed = lines
    .map((line, index) => {
      const prefix = getPrefix(index);
      return active ? line.slice(prefix.length) : prefix + line;
    })
    .join("\n");

  return {
    text: text.slice(0, lineStart) + changed + text.slice(end),
    start: lineStart + changed.length,
    end: lineStart + changed.length,
  };
};

export const applyFormat = (selection: Selection, format: Format): Selection => {
  const wrapper = WRAPPERS[format];
  if (wrapper) return wrap(selection, wrapper);

  const getPrefix = PREFIXES[format];
  return getPrefix ? prefixLines(selection, getPrefix) : selection;
};
