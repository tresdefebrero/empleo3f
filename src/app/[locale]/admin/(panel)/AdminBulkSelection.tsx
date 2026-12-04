"use client";
import type { BatchEntry } from "@/types/admin/contracts";
import { Archive, ArchiveRestore, Check, Eye, EyeOff, X } from "@/assets/icons";
import { BulkSelection } from "@/components/ui/BulkSelection";
import { useToast } from "@/hooks/feedback/useToast";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { bulkAdminAction } from "@/actions/admin/bulk";

const changedMessages = {
  publish: "changedPublish",
  unpublish: "changedUnpublish",
  archive: "changedArchive",
  restore: "changedRestore",
  open: "changedOpen",
  close: "changedClose",
  unverified: "changedUnverified",
  approve: "changedApprove",
  reject: "changedReject",
} as const;

const icons = {
  restore: ArchiveRestore,
  publish: Eye,
  unpublish: EyeOff,
  archive: Archive,
  approve: Check,
  reject: X,
};

export function AdminBulkSelection({
  kind,
  entries,
  archived = false,
  reviewable = true,
  children,
}: {
  kind: "offers" | "proposals";
  entries: BatchEntry[];
  archived?: boolean;
  reviewable?: boolean;
  children: ReactNode;
}) {
  const t = useTranslations("adminBulk");
  const notify = useToast();
  const router = useRouter();
  const offers = kind === "offers";
  const available: (keyof typeof icons)[] = offers
    ? archived
      ? ["restore"]
      : ["publish", "unpublish", "archive"]
    : reviewable
      ? ["approve", "reject"]
      : [];
  const options =
    offers && !archived
      ? {
          label: t("changeStatus"),
          placeholder: t("statusPlaceholder"),
          items: (["open", "close", "unverified"] as const).map((value) => {
            const label = t(value);
            return {
              value,
              label,
              confirmation: t("statusConfirmation", { label }),
            };
          }),
        }
      : undefined;

  async function apply(action: string, selected: BatchEntry[]) {
    try {
      const result = await bulkAdminAction(kind, action, selected);
      if (result.error) {
        notify({ tone: "error", message: result.error });
        return false;
      }
      const { changed, skipped } = result;
      const changedKey =
        changedMessages[action as keyof typeof changedMessages];
      const changedMessage = !changed
        ? ""
        : changedKey
          ? t(changedKey, { count: changed })
          : t("changed", { kind, count: changed });
      const skippedMessage =
        skipped || !changed ? t("skipped", { kind, count: skipped }) : "";
      notify({
        tone: changed ? "success" : "info",
        message: [changedMessage, skippedMessage].filter(Boolean).join(" "),
      });
      router.refresh();
      return true;
    } catch {
      notify({ tone: "error", message: t("failed") });
      return false;
    }
  }

  return (
    <BulkSelection
      entries={entries}
      countLabel={(count) => t("selected", { kind, count })}
      actions={available.map((value) => {
        const Icon = icons[value];
        return { value, label: t(value), icon: <Icon size={17} aria-hidden /> };
      })}
      options={options}
      inactiveMessage={!offers && !reviewable ? t("reviewed") : undefined}
      onApply={apply}
    >
      {children}
    </BulkSelection>
  );
}
