"use client";
import { Form } from "@/components/ui/FormLayout";
import { Label } from "@/components/ui/Label";
import { Paragraph } from "@/components/ui/Typography";
import { Button, Input } from "@/components/ui/Controls";

import { focus } from "@/components/ui/focus.styles";

import { useTranslations } from "next-intl";
import { useState, useActionState } from "react";
import { Eye, EyeOff } from "@/assets/icons";
import { signIn } from "../actions";

export function LoginForm({
  oferta,
  postulacion,
}: {
  oferta?: string;
  postulacion?: string;
}) {
  const t = useTranslations("adminLogin");
  const [error, action, pending] = useActionState(signIn, "");
  const [visible, setVisible] = useState(false);
  return (
    <Form action={action} className="grid min-w-0 gap-[0.4rem]">
      {oferta && postulacion && (
        <>
          <input type="hidden" name="oferta" value={oferta} />
          <input type="hidden" name="postulacion" value={postulacion} />
        </>
      )}
      <Label variant="uppercase" htmlFor="admin-user">
        {t("username")}
      </Label>
      <Input
        id="admin-user"
        name="username"
        autoComplete="username"
        required
        maxLength={200}
      />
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
          required
          maxLength={512}
        />
        <Button
          variant="custom"
          className={`absolute inset-y-0 right-px grid w-11 cursor-pointer place-items-center text-[#425164] ${focus}`}
          type="button"
          aria-label={t(visible ? "hidePassword" : "showPassword")}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={20} /> : <Eye size={20} />}
        </Button>
      </div>
      {error && (
        <Paragraph className="text-[#8a2929]" role="alert">
          {error}
        </Paragraph>
      )}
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
