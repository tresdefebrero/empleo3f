"use client";
import { control, focus, label, primary } from "@/components/municipal-styles";
import { useState, useActionState } from "react";
import { Eye, EyeOff } from "lucide-react";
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
      <input
        className={control}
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
        <input
          className={`${control} pr-[3.1rem]`}
          id="admin-password"
          name="password"
          type={visible ? "text" : "password"}
          autoComplete="current-password"
          required
          maxLength={512}
        />
        <button
          className={`absolute inset-y-0 right-px grid w-11 cursor-pointer place-items-center text-[#425164] ${focus}`}
          type="button"
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
      {error && (
        <p className="text-[#8a2929]" role="alert">
          {error}
        </p>
      )}
      <button
        className={`${primary} mt-[1.4rem] justify-self-center px-[2.8rem]`}
        type="submit"
        disabled={pending}
      >
        {pending ? "Ingresando…" : "Ingresar"}
      </button>
    </form>
  );
}
