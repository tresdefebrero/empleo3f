"use client";

import {
  Dialog,
  DialogHeader,
  DialogBody,
  DialogClose,
} from "@/components/ui/Dialog";
import { TablePagination } from "@/components/ui/TablePagination";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Controls";

import { SortableTableHeader } from "@/components/ui/SortableTableHeader";
import { useEffect, useRef } from "react";
import { useApplicantsDialog, useCloseApplicantsDialog } from "@/hooks/applications/useApplicantsDialog";
import { useApplicantPage } from "@/hooks/applications/useApplicantPage";
import { ApplicantsStoreProvider } from "@/providers/applications/ApplicantsStoreProvider";
import type {
  ApplicantsDialogProps,
  ApplicantsProviderProps,
  OpenApplicantsButtonProps,
} from "@/types/applications/applicants-dialog";
import { Download, UsersRound } from "@/assets/icons";
import { ApplicantRow } from "./applicant-row";
import {
  DataTable,
  TableHeader,
  TableHead,
  TableRow,
} from "@/components/ui/DataTable";

import { ActionTooltip } from "@/components/ui/ActionTooltip";

export function ApplicantCount({ job, count }: OpenApplicantsButtonProps) {
  const open = useApplicantsDialog((state) => state.open);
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
      onClick={() => open(job)}
    >
      <UsersRound size={16} aria-hidden />
      {count}
    </Button>
  );
}
export function ApplicantsProvider({ initial, children }: ApplicantsProviderProps) {
  return (
    <ApplicantsStoreProvider initial={initial}>
      {children}
      <CurrentApplicantsDialog />
    </ApplicantsStoreProvider>
  );
}

function CurrentApplicantsDialog() {
  const target = useApplicantsDialog((state) => state.target);
  const close = useCloseApplicantsDialog();
  return target && (
    <ApplicantsDialog key={target.job.id} target={target} onClose={close} />
  );
}

function ApplicantsDialog({ target, onClose }: ApplicantsDialogProps) {
  const { job } = target;
  const ref = useRef<HTMLDialogElement>(null);
  const selected = useRef<HTMLTableRowElement>(null);
  const {
    endpoint, data, error, sort, focusedApplication, changeSort, move,
    retry, updateReviewedAt, refresh,
  } = useApplicantPage(target);
  useEffect(() => {
    const el = ref.current;
    if (!el?.open) el?.showModal();
  }, []);
  useEffect(() => {
    if (data && focusedApplication)
      selected.current?.scrollIntoView({ block: "nearest" });
  }, [data, focusedApplication]);

  return (
    <Dialog
      variant="table"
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
      className="max-h-[min(90dvh,56rem)] w-[min(64rem,calc(100vw-1rem))] max-w-none motion-safe:open:animate-portal-enter"
    >
      <DialogHeader className="gap-2!">
        <div className="min-w-0">
          <Heading as="h2" id="applicants-title" variant="card">
            Postulaciones
          </Heading>
          <Paragraph className="mt-1 text-sm [overflow-wrap:anywhere]">
            {job.title}
          </Paragraph>
        </div>
        <DialogClose
          label="Cerrar postulaciones"
          className="hover:bg-white"
          onClick={() => ref.current?.close()}
        />
      </DialogHeader>
      <DialogBody className="p-3 sm:p-5" aria-busy={!error && !data}>
        {error ? (
          <div>
            <Paragraph role="alert">{error}</Paragraph>
            <Button
              variant="compact"
              type="button"
              className="mt-3"
              onClick={retry}
            >
              {focusedApplication ? "Ver postulaciones de esta oferta" : "Reintentar"}
            </Button>
          </div>
        ) : !data ? (
          <Paragraph role="status">Cargando postulaciones…</Paragraph>
        ) : (
          <>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <Paragraph role="status" variant="emphasis">
                {data.total}{" "}
                {data.total === 1 ? "postulación" : "postulaciones"}
              </Paragraph>
              {data.total > 0 && (
                <ActionTooltip label="Descargar todas en PDF">
                  <Link
                    navigation="native"
                    href={
                      "/api/admin/ofertas/" +
                      encodeURIComponent(job.id) +
                      "/pdf"
                    }
                    download
                    variant="compact"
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
                <TableHead>
                  <TableRow>
                    {[
                      ["postulante", "Postulante"],
                      ["contacto", "Contacto"],
                      ["fecha", "Fecha"],
                      ["estado", "Estado"],
                    ].map(([column, label]) => (
                      <SortableTableHeader
                        key={column}
                        column={column}
                        label={label}
                        sort={sort}
                        onSort={changeSort}
                      />
                    ))}
                    <TableHeader scope="col">Acciones</TableHeader>
                  </TableRow>
                </TableHead>
                <tbody>
                  {data.items.map((application) => (
                    <ApplicantRow
                      key={application.id}
                      rowRef={
                        focusedApplication === application.id ? selected : undefined
                      }
                      application={application}
                      endpoint={endpoint}
                      highlight={focusedApplication === application.id}
                      shareRoute={
                        "/admin/login?" +
                        new URLSearchParams({
                          oferta: job.id,
                          postulacion: application.id,
                        })
                      }
                      onReviewed={(reviewedAt) => updateReviewedAt(application.id, reviewedAt)}
                      onChanged={refresh}
                    />
                  ))}
                </tbody>
              </DataTable>
            )}
          </>
        )}
      </DialogBody>
      {data && data.pages > 1 && (
        <TablePagination
          page={data.page}
          pages={data.pages}
          label="Páginas de postulantes de la oferta"
          onPageChange={move}
          className="shrink-0 justify-between gap-1! border-t border-line bg-paper p-3 text-sm"
        />
      )}
    </Dialog>
  );
}
