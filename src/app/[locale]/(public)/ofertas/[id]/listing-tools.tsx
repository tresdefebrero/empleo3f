"use client";

import { Link } from "@/components/ui/Link";
import { Heading } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Controls";

import { offerSocialImagePath } from "@/lib/offers/public-paths";
import { downloadBlob } from "@/lib/browser/download";
import {
  Download,
  Instagram,
  Printer,
  Mail,
  MessageCircle,
} from "@/assets/icons";

export function ListingTools({
  title,
  publicText,
  id,
  shareUrl,
}: {
  title: string;
  publicText: string;
  id: string;
  shareUrl: string;
}) {
  const t = useTranslations("offer");
  const message = title + "\n" + shareUrl;
  function download() {
    downloadBlob(
      new Blob([publicText], { type: "text/plain;charset=utf-8" }),
      "oferta-" + id.replace(/[^\w-]+/g, "-") + ".txt",
      1000,
    );
  }
  return (
    <section aria-labelledby="compartir-oferta" className="print:hidden">
      <Heading as="h2" id="compartir-oferta" variant="eyebrow" className="mb-2">
        {t("shareTitle")}
      </Heading>
      <div className="-ml-2 flex flex-wrap gap-1">
        <Link
          navigation="native"
          variant="share"
          aria-label={t("whatsapp")}
          title={t("whatsapp")}
          href={"https://wa.me/?text=" + encodeURIComponent(message)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle aria-hidden />
        </Link>
        <Link
          navigation="native"
          variant="share"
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
        <Link
          navigation="native"
          variant="share"
          href={offerSocialImagePath(id) + "?formato=historia"}
          download={"oferta-" + id + "-historia.png"}
          aria-label={t("downloadStory")}
          title={t("downloadStory")}
        >
          <Instagram aria-hidden />
        </Link>
        <Button
          variant="share"
          type="button"
          aria-label={t("download")}
          title={t("download")}
          onClick={download}
        >
          <Download aria-hidden />
        </Button>
        <Button
          variant="share"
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
