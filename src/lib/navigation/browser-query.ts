export function replaceBrowserQuery(update: (params: URLSearchParams) => void) {
  const url = new URL(window.location.href);
  const original = url.search;
  update(url.searchParams);

  if (url.search !== original)
    window.history.replaceState(window.history.state, "", url);
}
