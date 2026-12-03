export type ToastTone = "success" | "info" | "error";

export type ToastNotice = {
  tone: ToastTone;
  message: string;
};

export type ToastItem = ToastNotice & { id: number };

export type ToastState = {
  notices: readonly ToastItem[];
  notify: (notice: ToastNotice) => void;
  dismiss: (id: number) => void;
};
