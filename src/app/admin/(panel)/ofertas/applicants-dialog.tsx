"use client";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Controls";

import { SortHeader } from "@/app/admin/SortHeader";
import {
  applicantSortColumns,
  tableSort,
  type TableSort,
} from "@/lib/admin-sort";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  UsersRound,
  X,
} from "@/assets/icons";
import { ApplicantRow, type Applicant } from "./applicant-row";
import { DataTable, TableHeader } from "@/components/ui/DataTable";

import { ActionTooltip } from "@/components/ui/ActionTooltip";

type JobSummary = { id: string; title: string; archived: boolean };
type Target = { job: JobSummary; applicationId?: string };
type ResponsePage = {
  items: Applicant[];
  total: number;
  page: number;
  pages: number;
};
const OpenDialog = createContext<((job: JobSummary) => void) | null>(null);
const control =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md border border-line bg-white px-3 text-sm font-semibold text-navy hover:bg-mint disabled:opacity-50";
export function ApplicantCount({
  job,
  count,
}: {
  job: JobSummary;
  count: number;
}) {
  const open = useContext(OpenDialog);
  return (
    <Button
      variant="compact"
      type="button"
      aria-haspopup="dialog"
      aria-label={
        count +
        " " +
        (count === 1 ? "postulación" : "postulaciones") +
        " para " +
        job.title
      }
      onClick={() => open?.(job)}
    >
      <UsersRound size={16} aria-hidden />
      {count}
    </Button>
  );
}
export function ApplicantsProvider({
  initial,
  children,
}: {
  initial: Target | null;
  children: ReactNode;
}) {
  const [target, setTarget] = useState(initial);
  function close() {
    setTarget(null);
    const url = new URL(window.location.href);
    if (url.searchParams.has("postulaciones")) {
      url.searchParams.delete("postulaciones");
      url.searchParams.delete("app");
      url.searchParams.delete("ordenPostulantes");
      url.searchParams.delete("dirPostulantes");
      window.history.replaceState(window.history.state, "", url);
    }
  }
  return (
    <OpenDialog.Provider value={(job) => setTarget({ job })}>
      {children}
      {target && (
        <ApplicantsDialog key={target.job.id} target={target} onClose={close} />
      )}
    </OpenDialog.Provider>
  );
}
function ApplicantsDialog({
  target,
  onClose,
}: {
  target: Target;
  onClose: () => void;
}) {
  const { job, applicationId } = target;
  const ref = useRef<HTMLDialogElement>(null);
  const selected = useRef<HTMLTableRowElement>(null);
  const endpoint =
    "/api/admin/ofertas/" + encodeURIComponent(job.id) + "/postulaciones";
  const [request, setRequest] = useState({
    page: 1,
    app: applicationId,
    attempt: 0,
  });
  const [sort, setSort] = useState<TableSort>(() => {
    const query =
      typeof window === "undefined"
        ? new URLSearchParams()
        : new URLSearchParams(window.location.search);
    return tableSort(
      {
        orden: query.get("ordenPostulantes"),
        dir: query.get("dirPostulantes"),
      },
      applicantSortColumns,
      "fecha",
      "desc",
    );
  });
  function changeSort(next: TableSort) {
    setSort(next);
    setRequest({ page: 1, app: undefined, attempt: 0 });
    const url = new URL(window.location.href);
    url.searchParams.set("postulaciones", job.id);
    url.searchParams.delete("app");
    url.searchParams.set("ordenPostulantes", next.orden);
    url.searchParams.set("dirPostulantes", next.dir);
    window.history.replaceState(window.history.state, "", url);
  }
  const [data, setData] = useState<ResponsePage | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const el = ref.current;
    if (!el?.open) el?.showModal();
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setData(null);
    setError("");
    async function load() {
      try {
        const query = new URLSearchParams(
          request.app ? { app: request.app } : { page: String(request.page) },
        );
        query.set("orden", sort.orden);
        query.set("dir", sort.dir);
        const response = await fetch(endpoint + "?" + query, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok)
          throw Error(
            response.status === 404
              ? "No encontramos la oferta o la postulación indicada."
              : response.status === 401 || response.status === 403
                ? "Tu sesión finalizó. Volvé a ingresar al panel."
                : "No se pudieron cargar las postulaciones.",
          );
        const result: ResponsePage = await response.json();
        if (!controller.signal.aborted) {
          setData(result);
        }
      } catch (err) {
        if (!controller.signal.aborted)
          setError(
            err instanceof Error && !(err instanceof TypeError)
              ? err.message
              : "No pudimos conectar con el portal.",
          );
      }
    }
    void load();
    return () => controller.abort();
  }, [endpoint, job.id, request, sort]);
  useEffect(() => {
    if (data && request.app)
      selected.current?.scrollIntoView({ block: "nearest" });
  }, [data, request.app]);
  const move = (page: number) =>
    setRequest({ page, app: undefined, attempt: 0 });
  return (
    <dialog
      ref={ref}
      aria-labelledby="applicants-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          const rect = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
          )
            ref.current?.close();
        }
      }}
      className="fixed inset-0 m-auto max-h-[min(90dvh,56rem)] w-[min(64rem,calc(100vw-1rem))] max-w-none flex-col overflow-hidden rounded-xl border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-navy/45 open:flex motion-safe:open:animate-portal-enter"
    >
      <header className="flex shrink-0 items-start justify-between gap-2 border-b border-line bg-mint p-4 sm:p-5">
        <div className="min-w-0">
          <Heading as="h2" id="applicants-title" variant="card">
            Postulaciones
          </Heading>
          <Paragraph className="mt-1 text-sm [overflow-wrap:anywhere]">{job.title}</Paragraph>
        </div>
        <Button
          variant="icon"
          type="button"
          aria-label="Cerrar postulaciones" className="hover:bg-white"
          onClick={() => ref.current?.close()}
        >
          <X size={20} aria-hidden />
        </Button>
      </header>
      <div
        className="min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-5"
        aria-busy={!error && !data}
      >
        {error ? (
          <div>
            <Paragraph role="alert">{error}</Paragraph>
            <Button
              variant="compact"
              type="button"
              className="mt-3"
              onClick={() =>
                request.app
                  ? move(1)
                  : setRequest((prev) => ({
                      ...prev,
                      attempt: prev.attempt + 1,
                    }))
              }
            >
              {request.app ? "Ver postulaciones de esta oferta" : "Reintentar"}
            </Button>
          </div>
        ) : !data ? (
          <Paragraph role="status">Cargando postulaciones…</Paragraph>
        ) : (
          <>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <Paragraph role="status" className="font-semibold text-navy">
                {data.total}{" "}
                {data.total === 1 ? "postulación" : "postulaciones"}
              </Paragraph>
              {data.total > 0 && (
                <ActionTooltip label="Descargar todas en PDF">
                  <Link navigation="native"
                    href={
                      "/api/admin/ofertas/" +
                      encodeURIComponent(job.id) +
                      "/pdf"
                    }
                    download
                    className={control}
                  >
                    <Download size={15} aria-hidden />
                  </Link>
                </ActionTooltip>
              )}
            </div>
            {data.items.length === 0 ? (
              <Paragraph className="py-5 text-sm">
                Esta oferta todavía no recibió postulaciones.
              </Paragraph>
            ) : (
              <DataTable label="Postulaciones de la oferta">
                <thead className="bg-navy text-white">
                  <tr>
                    {[
                      ["postulante", "Postulante"],
                      ["contacto", "Contacto"],
                      ["fecha", "Fecha"],
                      ["estado", "Estado"],
                    ].map(([column, label]) => (
                      <SortHeader
                        key={column}
                        column={column}
                        label={label}
                        sort={sort}
                        onSort={changeSort}
                      />
                    ))}
                    <TableHeader scope="col">
                      Acciones
                    </TableHeader>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((application) => (
                    <ApplicantRow
                      key={application.id}
                      rowRef={
                        request.app === application.id ? selected : undefined
                      }
                      application={application}
                      endpoint={endpoint}
                      highlight={request.app === application.id}
                      shareRoute={
                        "/admin/login?" +
                        new URLSearchParams({
                          oferta: job.id,
                          postulacion: application.id,
                        })
                      }
                      onReviewed={(reviewedAt) =>
                        setData(
                          (prev) =>
                            prev && {
                              ...prev,
                              items: prev.items.map((item) =>
                                item.id === application.id
                                  ? { ...item, reviewedAt }
                                  : item,
                              ),
                            },
                        )
                      }
                      onChanged={() =>
                        setRequest((prev) => ({
                          ...prev,
                          attempt: prev.attempt + 1,
                        }))
                      }
                    />
                  ))}
                </tbody>
              </DataTable>
            )}
          </>
        )}
      </div>
      {data && data.pages > 1 && (
        <nav
          aria-label="Páginas de postulantes de la oferta"
          className="flex shrink-0 flex-wrap items-center justify-between gap-1 border-t border-line bg-paper p-3"
        >
          <Button
            variant="compact"
            type="button"
            disabled={data.page <= 1}
            onClick={() => move(data.page - 1)}
          >
            <ChevronLeft size={15} aria-hidden />
            Anterior
          </Button>
          <span className="text-sm">
            Página {data.page} de {data.pages}
          </span>
          <Button
            variant="compact"
            type="button"
            disabled={data.page >= data.pages}
            onClick={() => move(data.page + 1)}
          >
            Siguiente
            <ChevronRight size={15} aria-hidden />
          </Button>
        </nav>
      )}
    </dialog>
  );
}
