import { emailAddress } from "@/schemas/shared/email-address";

export const mailboxPattern = /^[^-\s][^\r\n]*$/;
export const mailbox = emailAddress.regex(mailboxPattern);
