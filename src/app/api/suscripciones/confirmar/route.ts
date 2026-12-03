import { mailPage } from "@/services/subscriptions/mail-page";
export const runtime = "nodejs";
export function GET(request: Request) {
  return mailPage(request, "confirmar");
}
export function POST(request: Request) {
  return mailPage(request, "confirmar", true);
}
