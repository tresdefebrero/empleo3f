import { base } from "@/constants/mcp";
import { apiTranslator } from "@/i18n/messages";
import { OfferMutationError } from "@/lib/offers/offer-mutation-error";

export class McpOperationError extends Error {}

export function requireRecord<T>(record: T | null | undefined): T {
  if (record == null)
    throw new McpOperationError("No se encontró el registro solicitado.");
  return record;
}

export function toolFailure(error: unknown) {
  const message =
    error instanceof McpOperationError
      ? error.message
      : error instanceof OfferMutationError
        ? apiTranslator("adminErrors")(error.code)
        : "No se pudo completar la operación. Consultá el estado actual antes de reintentar.";
  return {
    isError: true,
    content: [{ type: "text" as const, text: message }],
  };
}

export function toolJson(value: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(value) }] };
}

export function toolPdf(path: string, bytes: Uint8Array) {
  return {
    content: [
      {
        type: "resource" as const,
        resource: {
          uri: base + path,
          mimeType: "application/pdf",
          blob: Buffer.from(bytes).toString("base64"),
        },
      },
    ],
  };
}
