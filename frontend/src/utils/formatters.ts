export function formatDate(date: string | null): string {
  if (!date) {
    return "No date";
  }

  const parsed = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsed.valueOf())
    ? date
    : new Intl.DateTimeFormat("en", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(parsed);
}

export function humanize(value: string | null): string {
  return value
    ? value.replaceAll("_", " ").toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase())
    : "Not set";
}
