"use client";

import { applicantSortColumns } from "@/constants/admin/sort";
import { apiMessage, decodeJson } from "@/lib/api/client";
import { tableSort } from "@/lib/admin/admin-sort";
import type { TableSort } from "@/types/tables/sort";
import { applicantsResponse } from "@/schemas/applications/list-response";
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
      { orden: query.get("ordenPostulantes"), dir: query.get("dirPostulantes") },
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
        const query = new URLSearchParams(
          request.app ? { app: request.app } : { page: String(request.page) },
        );
        query.set("orden", sort.orden);
        query.set("dir", sort.dir);
        const response = await fetch(endpoint + "?" + query, {
          cache: "no-store",
          signal: controller.signal,
        });
        const key =
          response.status === 404
            ? "jobOrApplicationMissing"
            : response.status === 401 || response.status === 403
              ? "sessionExpired"
              : "applicationsLoadFailed";
        const result = await decodeJson(response, applicantsResponse, t(key));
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
    const url = new URL(window.location.href);
    url.searchParams.set("postulaciones", job.id);
    url.searchParams.delete("app");
    url.searchParams.set("ordenPostulantes", next.orden);
    url.searchParams.set("dirPostulantes", next.dir);
    window.history.replaceState(window.history.state, "", url);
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
