"use client";

import { useActionState, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { beginSignIn, verifyEmailCode } from "@/actions/auth/email-sign-in";
import { Button, Input } from "@/components/ui/Controls";
import { FormErrorMessage } from "@/components/ui/FormErrorMessage";
import { Form, HiddenInput } from "@/components/ui/FormLayout";
import { Label } from "@/components/ui/Label";
import { Paragraph } from "@/components/ui/Typography";
import type { SignInStep } from "@/types/auth/sign-in-step";
import { PasswordForm } from "./password-form";

const initial: SignInStep = { step: "identifier", error: "" };

export function LoginForm({ children }: { children: ReactNode }) {
  const [attempt, setAttempt] = useState(0);
  return <LoginAttempt key={attempt} restart={() => setAttempt(attempt + 1)}>{children}</LoginAttempt>;
}

function LoginAttempt({ children, restart }: { children: ReactNode; restart: () => void }) {
  const t = useTranslations("adminLogin");
  const [step, begin, pending] = useActionState(beginSignIn, initial);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState(false);

  if (step.step === "identifier") {
    return (
      <Form variant="grid" action={begin}>
        <div>
          <Label htmlFor="sign-in-identifier" variant="uppercase">{t("identifier")}</Label>
          <Input id="sign-in-identifier" name="identifier" autoComplete="username" inputMode="email"
            autoCapitalize="none" spellCheck={false} maxLength={254} required value={identifier}
            onChange={event => setIdentifier(event.target.value)} aria-describedby="identifier-help" />
          <Paragraph id="identifier-help" variant="small" tone="secondary" className="mt-2">{t("identifierHelp")}</Paragraph>
        </div>
        <FormErrorMessage message={step.error} />
        <Button type="submit" disabled={pending}>{t(pending ? "continuing" : "continue")}</Button>
      </Form>
    );
  }

  if (step.step === "password" || password) {
    const username = step.step === "password" ? step.username : identifier.trim();
    return (
      <div className="grid gap-4">
        <Paragraph variant="small" className="break-words">{t("passwordFor", { username })}</Paragraph>
        <PasswordForm username={username}>{children}</PasswordForm>
        <Button type="button" variant="text" onClick={restart}>{t("changeIdentifier")}</Button>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <Paragraph variant="small">{t(step.municipal ? "municipalAccess" : "viewerAccess")}</Paragraph>
      <EmailCodeForm email={step.email}>{children}</EmailCodeForm>
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        <Button type="button" variant="text" onClick={restart}>{t("changeIdentifier")}</Button>
        <Button type="button" variant="text" onClick={() => setPassword(true)}>{t("passwordAccess")}</Button>
      </div>
    </div>
  );
}

function EmailCodeForm({ email, children }: { email: string; children: ReactNode }) {
  const t = useTranslations("adminLogin");
  const [error, verify, verifying] = useActionState(verifyEmailCode, "");
  const [resend, sendAgain, sending] = useActionState(beginSignIn, initial);
  const pending = verifying || sending;
  return (
    <>
      <Paragraph variant="small" id="code-help" className="break-words">{t("codeSent", { email })}</Paragraph>
      <Form variant="grid" action={verify}>
        {children}
        <HiddenInput name="email" value={email} />
        <div>
          <Label variant="uppercase" htmlFor="sign-in-code">{t("codeLabel")}</Label>
          <Input id="sign-in-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code"
            pattern="[0-9]{6}" maxLength={6} required autoFocus aria-describedby="code-help" />
        </div>
        <FormErrorMessage message={error} />
        <Button type="submit" disabled={pending}>{t(verifying ? "pending" : "submit")}</Button>
      </Form>
      <Form action={sendAgain}>
        <HiddenInput name="identifier" value={email} />
        <Button type="submit" variant="text" disabled={pending}>{t(sending ? "sending" : "resend")}</Button>
      </Form>
      {resend.step === "identifier" && <FormErrorMessage message={resend.error} />}
      <div role="status">
        {resend.step === "code" && !sending && <Paragraph variant="small">{t("resent")}</Paragraph>}
      </div>
    </>
  );
}
