const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

const sameYear = new Intl.DateTimeFormat("en", { day: "numeric", month: "short" });

const fullDate = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" });

export const formatDate = (value: string) => {
  const date = new Date(value);
  const formatter = date.getFullYear() === new Date().getFullYear() ? sameYear : fullDate;

  return formatter.format(date);
};

export const formatTime = (value: string) => {
  const seconds = Math.max(0, (Date.now() - new Date(value).getTime()) / 1000);
  const unit = UNITS.find(([, size]) => seconds >= size);

  if (!unit) return "Just now";
  if (seconds > 7 * 86_400) return formatDate(value);

  return relative.format(-Math.floor(seconds / unit[1]), unit[0]);
};

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
