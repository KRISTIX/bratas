"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

const labelClass =
  "font-display text-sm font-bold tracking-tight text-ink sm:text-base";

const fieldClass =
  "mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-base outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20";

export function ContactForm({
  locale,
  nameLabel,
  emailLabel,
  phoneLabel,
  messageLabel,
  submitLabel,
  successMessage,
  errorMessage,
}: {
  locale: string;
  nameLabel: string;
  emailLabel: string;
  phoneLabel: string;
  messageLabel: string;
  submitLabel: string;
  successMessage: string;
  errorMessage: string;
}) {
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">(
    "idle",
  );

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("submitting");

    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "contact",
          locale,
          name: String(data.get("name") ?? ""),
          email: String(data.get("email") ?? ""),
          phone: String(data.get("phone") ?? ""),
          message: String(data.get("message") ?? ""),
          website: String(data.get("website") ?? ""),
        }),
      });
      if (!response.ok) throw new Error("submit failed");
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <p className="rounded-2xl bg-brand/5 px-5 py-6 font-semibold text-ink" role="status">
        {successMessage}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4 border-t border-line pt-5">
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="absolute -left-[9999px] h-0 w-0"
        aria-hidden
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={labelClass}>{nameLabel}</span>
          <input name="name" type="text" required autoComplete="name" className={fieldClass} />
        </label>
        <label className="block">
          <span className={labelClass}>{emailLabel}</span>
          <input name="email" type="email" required autoComplete="email" className={fieldClass} />
        </label>
      </div>
      <label className="block">
        <span className={labelClass}>{phoneLabel}</span>
        <input name="phone" type="tel" autoComplete="tel" className={fieldClass} />
      </label>
      <label className="block">
        <span className={labelClass}>{messageLabel}</span>
        <textarea name="message" required rows={3} className={fieldClass} />
      </label>
      {status === "error" ? (
        <p className="text-base text-brand" role="alert">
          {errorMessage}
        </p>
      ) : null}
      <Button type="submit" size="lg" className="self-start text-base" disabled={status === "submitting"}>
        {submitLabel}
      </Button>
    </form>
  );
}
