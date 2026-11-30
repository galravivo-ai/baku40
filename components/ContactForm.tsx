"use client";
import { useState } from "react";

type Props = {
  title?: string;
  intro?: string;
  topics?: string[];
  subject?: string;
  context?: string;
  submitLabel?: string;
  askPhone?: boolean;
};

const KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;

export function ContactForm({
  title,
  intro,
  topics,
  subject = "פנייה חדשה מ-Baku40",
  context,
  submitLabel = "שליחה",
  askPhone = true,
}: Props) {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("botcheck")) return;
    if (!KEY) return setState("error");
    const topic = String(data.get("topic") ?? "");
    data.append("access_key", KEY);
    data.append("subject", topic ? `${subject} · ${topic}` : subject);
    data.append("from_name", "Baku40");
    data.append("page", window.location.href);
    if (context) data.append("context", context);
    setState("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", { method: "POST", body: data });
      const json = await res.json();
      if (json.success) {
        setState("ok");
        form.reset();
      } else setState("error");
    } catch {
      setState("error");
    }
  }

  if (state === "ok") {
    return (
      <div className="lead-form lead-form--done" role="status">
        <strong>הפנייה נשלחה</strong>
        <p>תודה. נחזור אליכם עד 3 ימי עבודה.</p>
      </div>
    );
  }

  return (
    <form className="lead-form" onSubmit={onSubmit} noValidate={false}>
      {title && <h3 className="lead-form__title">{title}</h3>}
      {intro && <p className="lead-form__intro">{intro}</p>}
      <div className="lead-form__grid">
        <label>
          <span>שם</span>
          <input name="name" required autoComplete="name" />
        </label>
        <label>
          <span>אימייל</span>
          <input name="email" type="email" required autoComplete="email" dir="ltr" />
        </label>
        {askPhone && (
          <label>
            <span>טלפון (לא חובה)</span>
            <input name="phone" type="tel" autoComplete="tel" dir="ltr" />
          </label>
        )}
        {topics && topics.length > 0 && (
          <label>
            <span>נושא</span>
            <select name="topic" defaultValue={topics[0]}>
              {topics.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      <label className="lead-form__full">
        <span>הודעה</span>
        <textarea name="message" rows={5} required />
      </label>
      <input type="checkbox" name="botcheck" className="lead-form__hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <p className="lead-form__legal">
        הפרטים משמשים רק כדי לחזור אליכם. <a href="/privacy/">מדיניות הפרטיות</a>
      </p>
      <button type="submit" className="btn btn--primary" disabled={state === "sending"}>
        {state === "sending" ? "שולח…" : submitLabel}
      </button>
      {state === "error" && (
        <p className="lead-form__error" role="alert">
          השליחה לא הצליחה. נסו שוב, או כתבו ל-hello@baku40.co.il.
        </p>
      )}
    </form>
  );
}
