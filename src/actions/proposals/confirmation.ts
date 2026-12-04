"use server";

import { confirmProposal } from "@/services/proposals/submission";

export async function submitConfirmation(_previous: string, form: FormData) {
  const token = form.get("token");
  return typeof token === "string" ? confirmProposal(token) : "invalid";
}
