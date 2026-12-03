"use server";

import { confirmProposal } from "@/services/proposals/proposals";

export async function submitConfirmation(_previous: string, form: FormData) {
  const token = form.get("token");
  return typeof token === "string" ? confirmProposal(token) : "invalid";
}
