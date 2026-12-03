import { AssistantBubble } from "@/components/assistant/AssistantBubble";
import { PageTransition } from "@/components/ui/PageTransition";
import { Header, Footer } from "@/components/Shell";
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <PageTransition
        id="contenido"
        className="motion-safe:[&_:is(a,button)]:transition-colors motion-safe:[&_:is(a,button)]:duration-150"
      >
        {children}
      </PageTransition>
      <Footer />
      <AssistantBubble />
    </>
  );
}
