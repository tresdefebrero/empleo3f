export function createSearchDebounce(commit: (value: string) => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  function cancel() {
    clearTimeout(timer);
    timer = undefined;
  }
  function flush(value: string) {
    cancel();
    commit(value);
  }
  function schedule(value: string) {
    cancel();
    if (value === "") commit(value);
    else timer = setTimeout(() => flush(value), 300);
  }
  return { cancel, flush, schedule };
}
