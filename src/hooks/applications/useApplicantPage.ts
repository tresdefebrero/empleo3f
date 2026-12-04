"use client";

import { applicantsDialogQuery } from "@/constants/admin/applications";
import { replaceBrowserQuery } from "@/lib/navigation/browser-query";
import { applicantSortColumns } from "@/constants/admin/sort";
import { apiMessage } from "@/lib/api/client";
import { tableSort } from "@/utils/tables/sort";
import type { TableSort } from "@/types/tables/sort";
import { fetchApplicantPage } from "@/services/applications/client/applicant";
import type { ApplicantPage } from "@/types/applications/contracts";
import type { ApplicantsDialogTarget, ApplicantsRequest } from "@/types/applications/applicants-dialog";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

export function useApplicantPage({ job, applicationId }: ApplicantsDialogTarget) {
  const t = useTranslations("adminApplicationFeedback");
  const endpoint = "/api/admin/ofertas/" + encodeURIComponent(job.id) + "/postulaciones";
  const [request, setRequest] = useState<ApplicantsRequest>({
    page: 1, app: applicationId, attempt: 0,
  });
  const [sort, setSort] = useState(() => {
    const query = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
    return tableSort(
      {
        orden: query.get(applicantsDialogQuery.sort),
        dir: query.get(applicantsDialogQuery.direction),
      },
      applicantSortColumns, "fecha", "desc",
    );
  });
  const [data, setData] = useState<ApplicantPage | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setData(null);
    setError("");

    async function load() {
      try {
        const result = await fetchApplicantPage(endpoint, request, sort, controller.signal, {
          missing: t("jobOrApplicationMissing"),
          expired: t("sessionExpired"),
          failed: t("applicationsLoadFailed"),
        });
        if (!controller.signal.aborted) setData(result);
      } catch (err) {
        if (!controller.signal.aborted)
          setError(apiMessage(err, t("connectionFailed")));
      }
    }
    void load();
    return () => controller.abort();
  }, [endpoint, request, sort, t]);

  function move(page: number) {
    setRequest({ page, attempt: 0 });
  }

  function changeSort(next: TableSort) {
    setSort(next);
    move(1);
    replaceBrowserQuery((params) => {
      params.set(applicantsDialogQuery.offer, job.id);
      params.delete(applicantsDialogQuery.application);
      params.set(applicantsDialogQuery.sort, next.orden);
      params.set(applicantsDialogQuery.direction, next.dir);
    });
  }

  function refresh() {
    setRequest((previous) => ({ ...previous, attempt: previous.attempt + 1 }));
  }

  function retry() {
    if (request.app) move(1);
    else refresh();
  }

  function updateReviewedAt(id: string, reviewedAt: string | null) {
    setData((previous) => previous && ({
      ...previous,
      items: previous.items.map((item) => item.id === id ? { ...item, reviewedAt } : item),
    }));
  }

  return {
    endpoint, data, error, sort, focusedApplication: request.app, changeSort,
    move, retry, updateReviewedAt, refresh,
  };
}
