"use client";
import { useEffect, useState } from "react";
import {
  Share2,
  Download,
  Printer,
  Mail,
  MessageCircle,
  ChevronDown,
} from "lucide-react";

const summary =
  "inline-flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-full border border-[#72a5a1] bg-white/20 px-3 py-2 text-sm font-semibold [&::-webkit-details-marker]:hidden";
const menu =
  "absolute left-0 z-10 mt-1 min-w-44 rounded-lg border border-slate-200 bg-white p-1 shadow-lg md:right-0 md:left-auto [&_a]:flex [&_button]:flex [&_a]:w-full [&_button]:w-full [&_a]:items-center [&_button]:items-center [&_a]:gap-2 [&_button]:gap-2 [&_a]:p-2 [&_button]:p-2 [&_a]:text-sm [&_button]:text-sm [&_a:hover]:bg-teal-50 [&_button:hover]:bg-teal-50";
export function ListingTools({
  title,
  sourceUrl,
  publicText,
  id,
}: {
  title: string;
  sourceUrl: string | null;
  publicText: string;
  id: string;
}) {
  const [url, setUrl] = useState(sourceUrl || "");
  useEffect(() => {
    if (
      !sourceUrl &&
      location.protocol === "https:" &&
      !/^(localhost|127\.|\[::1\])/.test(location.hostname)
    )
      setUrl(location.href.split("#")[0]);
  }, [sourceUrl]);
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
    <div className="flex gap-2 print:hidden">
      <details className="relative" name="acciones-oferta">
        <summary className={summary}>
          <Share2 size={16} />
          Compartir
          <ChevronDown size={13} />
        </summary>
        <div className={menu}>
          <a
            href={"https://wa.me/?text=" + encodeURIComponent(message)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={16} /> WhatsApp
          </a>
          <a
            href={
              "mailto:?subject=" +
              encodeURIComponent(title) +
              "&body=" +
              encodeURIComponent(message)
            }
          >
            <Mail size={16} /> Correo
          </a>
        </div>
      </details>
      <details className="relative" name="acciones-oferta">
        <summary className={summary}>
          <Download size={16} />
          Guardar
          <ChevronDown size={13} />
        </summary>
        <div className={menu}>
          <button type="button" onClick={download}>
            <Download size={16} />
            Descargar ficha
          </button>
          <button type="button" onClick={() => window.print()}>
            <Printer size={16} />
            Imprimir ficha
          </button>
        </div>
      </details>
    </div>
  );
}
