const entities = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
} as const;

export function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (char) => entities[char as keyof typeof entities],
  );
}
