"use client";
import { FormErrorMessage } from "@/components/ui/FormErrorMessage";
import { Form, HiddenInput } from "@/components/ui/FormLayout";
import { Label } from "@/components/ui/Label";
import { Button, Input } from "@/components/ui/Controls";

import { useTranslations } from "next-intl";
import { useState, useActionState, type ReactNode } from "react";
import { Eye, EyeOff } from "@/assets/icons";
import { signIn } from "@/actions/auth/session";

export function PasswordForm({ username, children }: { username: string; children: ReactNode }) {
  const t = useTranslations("adminLogin");
  const [error, action, pending] = useActionState(signIn, "");
  const [visible, setVisible] = useState(false);
  return (
    <Form action={action} className="grid min-w-0 gap-[0.4rem]">
      {children}
      <HiddenInput name="username" value={username} />
      <Label
        variant="uppercase"
        className="mt-[0.9rem]"
        htmlFor="admin-password"
      >
        {t("password")}
      </Label>
      <div className="relative">
        <Input
          className="pr-[3.1rem]"
          id="admin-password"
          name="password"
          type={visible ? "text" : "password"}
          autoComplete="current-password"
          autoFocus
          required
          maxLength={256}
        />
        <Button
          variant="custom"
          className="absolute inset-y-0 right-px grid w-11 cursor-pointer place-items-center text-[#425164]"
          type="button"
          aria-label={t(visible ? "hidePassword" : "showPassword")}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={20} /> : <Eye size={20} />}
        </Button>
      </div>
      <FormErrorMessage message={error} variant="body" />
      <Button
        className="mt-[1.4rem] justify-self-center px-[2.8rem]"
        type="submit"
        disabled={pending}
      >
        {t(pending ? "pending" : "submit")}
      </Button>
    </Form>
  );
}
