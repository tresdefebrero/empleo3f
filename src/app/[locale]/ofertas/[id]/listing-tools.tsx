"use client";
import { Link } from "@/components/ui/Link";
import { Heading } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Controls";

import { useEffect, useState } from "react";
import {
  Download,
  Instagram,
  Printer,
  Mail,
  MessageCircle,
} from "@/assets/icons";

const iconButton =
  "inline-flex size-11 items-center justify-center rounded-full text-navy transition-colors hover:bg-white focus-visible:bg-white";
export function ListingTools({
  title,
  publicText,
  id,
}: {
  title: string;
  publicText: string;
  id: string;
}) {
  const t = useTranslations("offer");
  const [url, setUrl] = useState("");
  useEffect(() => {
    setUrl(window.location.origin + window.location.pathname);
  }, [id]);
  const message = [title, url].filter(Boolean).join("\n");
  function download() {
    const data = URL.createObjectURL(
      new Blob([publicText], { type: "text/plain;charset=utf-8" }),
    );
    const anchor = document.createElement("a");
    anchor.href = data;
    anchor.download = "oferta-" + id.replace(/[^\w-]+/g, "-") + ".txt";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(data), 1000);
  }
  return (
    <section aria-labelledby="compartir-oferta" className="print:hidden">
      <Heading as="h2"
        id="compartir-oferta"
        className="mb-2 text-xs font-bold tracking-wide uppercase"
      >
        Compartir
      </Heading>
      <div className="-ml-2 flex flex-wrap gap-1">
        {url && (
          <>
            <Link navigation="native"
              className={iconButton}
              aria-label={t("whatsapp")}
              title={t("whatsapp")}
              href={"https://wa.me/?text=" + encodeURIComponent(message)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle aria-hidden />
            </Link>
            <Link navigation="native"
              className={iconButton}
              aria-label={t("shareEmail")}
              title={t("shareEmail")}
              href={
                "mailto:?subject=" +
                encodeURIComponent(title) +
                "&body=" +
                encodeURIComponent(message)
              }
            >
              <Mail aria-hidden />
            </Link>
          </>
        )}
        <Link navigation="native"
          className={iconButton}
          href={
            "/social/ofertas/" +
            encodeURIComponent(id) +
            ".png?formato=historia"
          }
          download={"oferta-" + id + "-historia.png"}
          aria-label={t("downloadStory")}
          title={t("downloadStory")}
        >
          <Instagram aria-hidden />
        </Link>
        <Button
          variant="custom"
          className={iconButton}
          type="button"
          aria-label={t("download")}
          title={t("download")}
          onClick={download}
        >
          <Download aria-hidden />
        </Button>
        <Button
          variant="custom"
          className={iconButton}
          type="button"
          aria-label={t("print")}
          title={t("print")}
          onClick={() => window.print()}
        >
          <Printer aria-hidden />
        </Button>
      </div>
    </section>
  );
}
