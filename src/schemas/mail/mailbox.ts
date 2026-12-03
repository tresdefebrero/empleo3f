import { emailAddress, trimmedEmailAddress } from "@/schemas/shared/email-address";

const mailboxPattern = /^[^-\s][^\r\n]*$/;
export const mailbox = emailAddress.regex(mailboxPattern);
export const trimmedMailbox = trimmedEmailAddress.regex(mailboxPattern);
