export function pageBounds(total: number, requested: number, pageSize: number) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(pages, Math.max(1, requested));
  return { total, page, pages, offset: (page - 1) * pageSize };
}
