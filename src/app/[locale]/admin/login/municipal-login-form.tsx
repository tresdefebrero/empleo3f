"use client";

import { useActionState, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { requestMunicipalCode, verifyMunicipalCode } from "@/actions/auth/municipal-otp";
import { Button, Input } from "@/components/ui/Controls";
import { FormErrorMessage } from "@/components/ui/FormErrorMessage";
import { Form, HiddenInput } from "@/components/ui/FormLayout";
import { Label } from "@/components/ui/Label";
import { Paragraph } from "@/components/ui/Typography";

const initialRequest = { email: "", error: "" };

export function MunicipalLoginForm({ children }: { children: ReactNode }) {
  const [attempt, setAttempt] = useState(0);
  return (
    <MunicipalLoginAttempt key={attempt} onChangeEmail={() => setAttempt(attempt + 1)}>
      {children}
    </MunicipalLoginAttempt>
  );
}

function MunicipalLoginAttempt({ children, onChangeEmail }: { children: ReactNode; onChangeEmail: () => void }) {
  const t = useTranslations("adminLogin");
  const [request, send, sending] = useActionState(requestMunicipalCode, initialRequest);
  const [email, setEmail] = useState("");

  if (request.email) {
    return (
      <VerifyMunicipalCode email={request.email} onChangeEmail={onChangeEmail}>
        {children}
      </VerifyMunicipalCode>
    );
  }

  return (
    <Form variant="grid" action={send}>
      <div>
        <Label variant="uppercase" htmlFor="municipal-email">{t("email")}</Label>
        <Input id="municipal-email" name="email" type="email" autoComplete="email" autoCapitalize="none"
          spellCheck={false} required maxLength={254} aria-describedby="municipal-email-help"
          value={email} onChange={(event) => setEmail(event.target.value)} />
        <Paragraph id="municipal-email-help" variant="small" tone="secondary" className="mt-2">
          {t("emailHelp")}
        </Paragraph>
      </div>
      <FormErrorMessage message={request.error} />
      <Button type="submit" disabled={sending}>{t(sending ? "sending" : "sendCode")}</Button>
    </Form>
  );
}

function VerifyMunicipalCode({ email, onChangeEmail, children }: {
  email: string;
  onChangeEmail: () => void;
  children: ReactNode;
}) {
  const t = useTranslations("adminLogin");
  const [error, verify, verifying] = useActionState(verifyMunicipalCode, "");
  const [resend, sendAgain, sending] = useActionState(requestMunicipalCode, initialRequest);
  const pending = verifying || sending;

  return (
    <div className="grid gap-4">
      <Paragraph variant="small" id="municipal-code-help" className="break-words">{t("codeSent", { email })}</Paragraph>
      <Form variant="grid" action={verify}>
        {children}
        <HiddenInput name="email" value={email} />
        <div>
          <Label variant="uppercase" htmlFor="municipal-code">{t("codeLabel")}</Label>
          <Input id="municipal-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code"
            pattern="[0-9]{6}" maxLength={6} required autoFocus aria-describedby="municipal-code-help" />
        </div>
        <FormErrorMessage message={error} />
        <Button type="submit" disabled={pending}>{t(verifying ? "pending" : "submit")}</Button>
      </Form>
      <Form action={sendAgain} className="flex flex-wrap gap-x-4 gap-y-2">
        <HiddenInput name="email" value={email} />
        <Button type="submit" variant="text" disabled={pending}>{t(sending ? "sending" : "resend")}</Button>
        <Button type="button" variant="text" disabled={pending} onClick={onChangeEmail}>{t("changeEmail")}</Button>
      </Form>
      <FormErrorMessage message={resend.error} />
      <div role="status">
        {resend.email && !sending && <Paragraph variant="small">{t("resent")}</Paragraph>}
      </div>
    </div>
  );
}
