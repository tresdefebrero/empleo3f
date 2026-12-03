"use client";
import { Button, ChoiceInput, Input } from "@/components/ui/Controls";

import { ArrowLeft, ArrowRight, Mail } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { featureCard, featureCopy, featureIntro, featureLayout, featureTitle, label } from "@/components/municipal-styles";
import { PageContainer } from "@/components/ui/PageContainer";
import { sectorNames } from "@/lib/job-sectors";

export default function Subscribe({ inline = false }: { inline?: boolean }) {
  const emailId = useId();
  const [step, setStep] = useState<"email" | "categories" | "sent">("email");
  const [email, setEmail] = useState("");
  const [selected, setSelected] = useState<string[]>(() => [...sectorNames]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState("");
  const pending = useRef(false);
  const shouldFocus = useRef(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const allRef = useRef<HTMLInputElement>(null);
  const all = selected.length === sectorNames.length;
  useEffect(() => {
    if (allRef.current)
      allRef.current.indeterminate = selected.length > 0 && !all;
  }, [step, selected, all]);
  useEffect(() => {
    if (!shouldFocus.current) return;
    if (step === "email") emailRef.current?.focus();
    else headingRef.current?.focus();
    shouldFocus.current = false;
  }, [step]);
  function changeStep(next: typeof step) {
    shouldFocus.current = true;
    setError("");
    setStep(next);
  }
  function toggle(value: string) {
    setError("");
    setSelected((previous) =>
      previous.includes(value)
        ? previous.filter((item) => item !== value)
        : [...previous, value],
    );
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === "email") {
      setEmail(email.trim());
      changeStep("categories");
      return;
    }
    if (step !== "categories" || pending.current) return;
    if (selected.length === 0) {
      setError("Elegí al menos un sector o marcá «Todos los sectores».");
      allRef.current?.focus();
      return;
    }
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/suscripciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          categories: all
            ? []
            : sectorNames.filter((name) => selected.includes(name)),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(
          data.error || "No pudimos enviar la solicitud. Volvé a intentarlo.",
        );
        return;
      }
      setReceipt(
        data.message || "Revisá tu correo para confirmar las alertas.",
      );
      changeStep("sent");
    } catch {
      setError("No pudimos conectar con el portal. Probá de nuevo.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  const Title = inline ? "h2" : "h1",
    Subheading = inline ? "h3" : "h2";
  return (
    <section
      id={inline ? "suscripcion" : undefined}
      className={inline ? "bg-aqua py-7 text-navy sm:py-10" : featureLayout}
    >
      <PageContainer
        constrained={inline}
        className={inline ? "grid items-start gap-5 lg:grid-cols-2 lg:gap-12" : undefined}
      >
        <header>
          {!inline && <Mail size={30} className="mb-[0.7rem]" aria-hidden />}
          <Title
            className={
              inline
                ? "text-2xl font-bold tracking-tight sm:text-3xl"
                : featureTitle
            }
          >
            {inline ? "Recibí alertas de empleo" : "Alertas de empleo"}
          </Title>
          <p className={inline ? "mt-2 max-w-[44ch] text-sm" : featureIntro}>
            Recibí un boletín con las nuevas búsquedas de los
            sectores que te interesan.
          </p>
        </header>
        {step === "sent" ? (
          <div className={inline ? "min-w-0" : featureCard}>
            <Subheading
              tabIndex={-1}
              ref={headingRef}
              className="text-xl font-semibold"
            >
              Solicitud recibida
            </Subheading>
            <p className="mt-2 text-sm leading-relaxed">{receipt}</p>
            <Button
              variant="custom"
              type="button"
              className="mt-3 text-sm font-semibold underline"
              onClick={() => {
                setEmail("");
                setSelected([...sectorNames]);
                changeStep("email");
              }}
            >
              Usar otro correo
            </Button>
          </div>
        ) : (
          <form
            onSubmit={submit}
            aria-busy={busy}
            className={inline ? "min-w-0" : featureCard}
          >
            <p className="mb-2 text-xs font-semibold tracking-wide">
              Paso {step === "email" ? "1" : "2"} de 2
            </p>
            {step === "email" ? (
              <>
                <label
                  htmlFor={emailId}
                  className={
                    inline ? "mb-2 block text-sm font-semibold" : label
                  }
                >
                  Tu correo electrónico
                </label>
                <div
                  className={
                    inline ? "flex flex-col gap-2 sm:flex-row sm:gap-0" : ""
                  }
                >
                  <Input
                    variant={inline ? "custom" : "standard"}
                    ref={emailRef}
                    id={emailId}
                    className={
                      inline
                        ? "min-h-11 min-w-0 flex-1 rounded-sm border border-[#889da8] bg-white px-3 text-base text-ink sm:rounded-r-none"
                        : "mt-2"
                    }
                    placeholder="nombre@ejemplo.com"
                    type="email"
                    required
                    autoComplete="email"
                    maxLength={254}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                  {inline && (
                    <Button
                      variant="filled"
                      type="submit"
                      className="sm:rounded-l-none"
                    >
                      Continuar <ArrowRight size={17} aria-hidden />
                    </Button>
                  )}
                </div>
                <p
                  className={
                    inline ? "mt-2 text-xs leading-normal" : featureCopy
                  }
                >
                  En el próximo paso podés elegir los sectores de las alertas.
                </p>
                {!inline && (
                  <Button type="submit">
                    Continuar <ArrowRight size={17} aria-hidden />
                  </Button>
                )}
              </>
            ) : (
              <>
                <Subheading
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-xl font-semibold"
                >
                  Elegí tus sectores
                </Subheading>
                <p className="mt-1 text-sm break-words">
                  Correo para las alertas: <strong>{email}</strong>
                </p>
                <fieldset disabled={busy} className="mt-3">
                  <legend className="sr-only">Sectores de las alertas</legend>
                  <label className="mb-2 flex min-h-10 cursor-pointer items-center gap-2 border-b border-navy/20 pb-2 font-semibold">
                    <ChoiceInput
                      ref={allRef}
                      checked={all}
                      onChange={() => {
                        setError("");
                        setSelected(all ? [] : [...sectorNames]);
                      }}
                    />
                    Todos los sectores
                  </label>
                  <div className="grid gap-x-4 sm:grid-cols-2">
                    {sectorNames.map((name) => (
                      <label
                        key={name}
                        className="flex min-h-10 cursor-pointer items-center gap-2 text-sm"
                      >
                        <ChoiceInput
                          checked={selected.includes(name)}
                          onChange={() => toggle(name)}
                        />
                        {name}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <p className="my-3 text-xs leading-relaxed">
                  Te enviaremos un enlace de confirmación. Podés cancelar las
                  alertas desde cualquiera de los avisos.
                </p>
                {error && (
                  <p
                    role="alert"
                    className="mb-3 rounded bg-white px-3 py-2 text-sm text-red-800"
                  >
                    {error}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={inline ? "custom" : "secondary"}
                    type="button"
                    className={
                      inline
                        ? "inline-flex min-h-11 items-center gap-2 px-3 text-sm font-semibold underline"
                        : undefined
                    }
                    disabled={busy}
                    onClick={() => changeStep("email")}
                  >
                    <ArrowLeft size={16} aria-hidden />
                    Volver
                  </Button>
                  <Button variant={inline ? "filled" : "primary"} type="submit" disabled={busy}>
                    {busy ? "Enviando…" : "Suscribirme"}{" "}
                    <ArrowRight size={16} aria-hidden />
                  </Button>
                </div>
              </>
            )}
          </form>
        )}
      </PageContainer>
    </section>
  );
}
