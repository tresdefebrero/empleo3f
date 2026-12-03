"use client";
import { useCallback } from "react";
import { useToast } from "./useToast";

export function useErrorNotice(
  action: (previous: string, form: FormData) => Promise<string>,
) {
  const notify = useToast();
  return useCallback(
    async (previous: string, form: FormData) => {
      const error = await action(previous, form);
      if (error) notify({ tone: "error", message: error });
      return error;
    },
    [action, notify],
  );
}
