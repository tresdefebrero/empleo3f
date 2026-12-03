import type { ToastState } from "@/types/ui/toast";
import { createStore } from "zustand/vanilla";

export function createToastStore() {
  let lastId = 0;

  return createStore<ToastState>()((set) => ({
    notices: [],
    notify: (notice) =>
      set(({ notices }) => ({ notices: [...notices, { ...notice, id: ++lastId }] })),
    dismiss: (id) =>
      set(({ notices }) => ({ notices: notices.filter((notice) => notice.id !== id) })),
  }));
}
