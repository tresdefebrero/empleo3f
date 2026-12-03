"use server";

import { confirmProposal } from "@/lib/proposals";

export async function submitConfirmation(_previous: string, form: FormData) {
  const token = form.get("token");
  return typeof token === "string" ? confirmProposal(token) : "invalid";
}
