import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import type { WithChildren } from "@/types/ui/layout";
import { ToastProvider } from "@/providers/feedback/ToastProvider";
import { AssistantBubble } from "@/components/assistant/AssistantBubble";
import { Header, Footer } from "@/components/Shell";
export default async function PublicLayout({ children }: WithChildren) {
  const allMessages = await getMessages();
  const publicMessages = Object.fromEntries(
    Object.entries(allMessages).filter(
      ([namespace]) =>
        !namespace.startsWith("admin") &&
        namespace !== "bulkSelection" &&
        namespace !== "mail",
    ),
  );
  return (
    <NextIntlClientProvider messages={publicMessages}>
      <ToastProvider>
        <Header />
        <div
          id="contenido"
          className="motion-safe:[&_:is(a,button)]:transition-colors motion-safe:[&_:is(a,button)]:duration-150"
        >
          {children}
        </div>
        <Footer />
        <AssistantBubble />
      </ToastProvider>
    </NextIntlClientProvider>
  );
}
