"use client";
import { Paragraph } from "@/components/ui/Typography";
import { Button, Input } from "@/components/ui/Controls";

import { focus, label } from "@/components/municipal-styles";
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
  const [error, action, pending] = useActionState(signIn, "");
  const [visible, setVisible] = useState(false);
  return (
    <form action={action} className="grid min-w-0 gap-[0.4rem]">
      {oferta && postulacion && (
        <>
          <input type="hidden" name="oferta" value={oferta} />
          <input type="hidden" name="postulacion" value={postulacion} />
        </>
      )}
      <label className={label} htmlFor="admin-user">
        Usuario
      </label>
      <Input
        id="admin-user"
        name="username"
        autoComplete="username"
        required
        maxLength={200}
      />
      <label className={`${label} mt-[0.9rem]`} htmlFor="admin-password">
        Contraseña
      </label>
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
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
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
        {pending ? "Ingresando…" : "Ingresar"}
      </Button>
    </form>
  );
}
