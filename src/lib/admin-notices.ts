import { type actionNotices } from "@/constants/admin/notices";

export function withNotice(path: string, code: keyof typeof actionNotices) {
  const join = path.includes("?") ? "&" : "?";
  return (
    path +
    join +
    new URLSearchParams({ aviso: code, operacion: crypto.randomUUID() })
  );
}
