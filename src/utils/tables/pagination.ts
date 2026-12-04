export function pageBounds(total: number, requested: number, pageSize: number) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(pages, Math.max(1, requested));
  return { total, page, pages, offset: (page - 1) * pageSize };
}

export function offsetPage<T>(items: readonly T[], offset: number, limit: number) {
  const end = offset + limit;
  return {
    total: items.length,
    nextOffset: end < items.length ? end : null,
    items: items.slice(offset, end),
  };
}
