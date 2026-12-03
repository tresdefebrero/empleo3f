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
import { useEffect, useId, useRef } from "react";
import { useTranslations } from "next-intl";
import { useApplicantsDialog, useCloseApplicantsDialog } from "@/hooks/applications/useApplicantsDialog";
import { useModalDialog } from "@/hooks/dialog/useModalDialog";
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
  TableBody,
  DataTable,
  TableHeader,
  TableHead,
  TableRow,
} from "@/components/ui/DataTable";

import { ActionTooltip } from "@/components/ui/ActionTooltip";

export function ApplicantCount({ job, count }: OpenApplicantsButtonProps) {
  const t = useTranslations("adminApplications");
  const open = useApplicantsDialog((state) => state.open);
  return (
    <Button
      variant="compact"
      type="button"
      aria-haspopup="dialog"
      aria-label={t("countForOffer", { count, offer: job.title })}
      onClick={() => open(job)}
    >
      <UsersRound size={16} aria-hidden />
      {count}
    </Button>
  );
}
export function ApplicantsProvider({ initial, children }: ApplicantsProviderProps) {
  const key = initial ? JSON.stringify([initial.job.id, initial.applicationId]) : "closed";
  return (
    <ApplicantsStoreProvider key={key} initial={initial}>
      {children}
      <CurrentApplicantsDialog />
    </ApplicantsStoreProvider>
  );
}

function CurrentApplicantsDialog() {
  const target = useApplicantsDialog((state) => state.target);
  const close = useCloseApplicantsDialog();
  return target && (
    <ApplicantsDialog key={JSON.stringify([target.job.id, target.applicationId])} target={target} onClose={close} />
  );
}

function ApplicantsDialog({ target, onClose }: ApplicantsDialogProps) {
  const t = useTranslations("adminApplications");
  const titleId = useId();
  const { job } = target;
  const ref = useModalDialog();
  const selected = useRef<HTMLTableRowElement>(null);
  const {
    endpoint, data, error, sort, focusedApplication, changeSort, move,
    retry, updateReviewedAt, refresh,
  } = useApplicantPage(target);
  useEffect(() => {
    if (data && focusedApplication)
      selected.current?.scrollIntoView({ block: "nearest" });
  }, [data, focusedApplication]);

  return (
    <Dialog
      variant="table"
      ref={ref}
      aria-labelledby={titleId}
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
          <Heading as="h2" id={titleId} variant="card">
            {t("title")}
          </Heading>
          <Paragraph className="mt-1 text-sm [overflow-wrap:anywhere]">
            {job.title}
          </Paragraph>
        </div>
        <DialogClose
          label={t("offer.close")}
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
              {t(focusedApplication ? "offer.showAll" : "offer.retry")}
            </Button>
          </div>
        ) : !data ? (
          <Paragraph role="status">{t("offer.loading")}</Paragraph>
        ) : (
          <>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <Paragraph role="status" variant="emphasis">
                {t("count", { count: data.total })}
              </Paragraph>
              {data.total > 0 && (
                <ActionTooltip label={t("offer.downloadAll")}>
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
                {t("offer.empty")}
              </Paragraph>
            ) : (
              <DataTable label={t("offer.table")}>
                <TableHead>
                  <TableRow>
                    {[
                      ["postulante", t("columns.applicant")],
                      ["contacto", t("columns.contact")],
                      ["fecha", t("columns.date")],
                      ["estado", t("columns.status")],
                    ].map(([column, label]) => (
                      <SortableTableHeader
                        key={column}
                        column={column}
                        label={label}
                        sort={sort}
                        onSort={changeSort}
                      />
                    ))}
                    <TableHeader scope="col">{t("columns.actions")}</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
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
                </TableBody>
              </DataTable>
            )}
          </>
        )}
      </DialogBody>
      {data && data.pages > 1 && (
        <TablePagination
          page={data.page}
          pages={data.pages}
          label={t("offer.pages")}
          onPageChange={move}
          className="shrink-0 justify-between gap-1! border-t border-line bg-paper p-3 text-sm"
        />
      )}
    </Dialog>
  );
}
