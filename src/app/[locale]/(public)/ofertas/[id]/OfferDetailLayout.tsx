import { PageContainer } from "@/components/ui/PageContainer";
import type { ComponentProps, PropsWithChildren } from "react";

export function OfferDetailMain(props: ComponentProps<"main">) {
  return (
    <main
      {...props}
      className="min-h-[70vh] bg-white text-navy [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-cyan-700"
    />
  );
}

export function OfferDetailHero({ children }: PropsWithChildren) {
  return (
    <header
      id="cabecera-oferta"
      className="bg-[#b6e9df] pt-7 pb-9 lg:pt-10 lg:pb-12 print:bg-white print:py-0"
    >
      <PageContainer className="print:w-full">{children}</PageContainer>
    </header>
  );
}

export function OfferDetailSummary({ children }: PropsWithChildren) {
  return (
    <div className="grid items-start gap-5 pt-6 md:grid-cols-[minmax(0,1fr)_auto] lg:gap-14 print:block">
      {children}
    </div>
  );
}

export function OfferDetailGrid({ children }: PropsWithChildren) {
  return (
    <PageContainer className="grid gap-6 py-8 md:grid-cols-[minmax(0,1fr)_14rem] lg:grid-cols-[minmax(8rem,.75fr)_minmax(0,2.7fr)_minmax(12rem,1.05fr)] lg:gap-9 lg:py-14 print:block print:w-full print:py-2">
      {children}
    </PageContainer>
  );
}
