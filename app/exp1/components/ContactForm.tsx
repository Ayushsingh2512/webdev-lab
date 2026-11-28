"use client";

import { useState, type FormEvent } from "react";
import { CONTACT_DATA } from "../data";

interface FormValues {
  name: string;
  email: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_VALUES: FormValues = {
  name: "",
  email: "",
  message: "",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0d12]";

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Please enter your name.";
  }

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.message.trim()) {
    errors.message = "Please enter a short message.";
  }

  return errors;
}

/**
 * Front-end-only contact form with required-field and email validation.
 * Displays an accessible confirmation banner upon valid submission.
 */
export function ContactForm() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (field: keyof FormValues, nextValue: string) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateForm(values);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitted(false);
      return;
    }

    setErrors({});
    setSubmitted(true);
    setValues(INITIAL_VALUES);
  };

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex h-full flex-col justify-between rounded-2xl border border-teal-400/25 bg-teal-500/[0.07] p-6 backdrop-blur-md sm:p-8"
      >
        <div className="space-y-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-400/10 px-3 py-1 font-mono text-xs text-teal-200">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-teal-300" />
            Validated
          </span>
          <h3 className="text-xl font-semibold text-white">
            {CONTACT_DATA.form.successTitle}
          </h3>
          <p className="text-sm leading-relaxed text-zinc-300">
            {CONTACT_DATA.form.successBody}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className={`mt-6 inline-flex w-fit items-center rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 font-mono text-xs font-medium text-zinc-100 transition-colors hover:bg-white/10 motion-reduce:transition-none ${FOCUS_RING}`}
        >
          {CONTACT_DATA.form.resetLabel}
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md sm:p-8"
    >
      <h3 className="mb-5 text-lg font-semibold text-white">
        {CONTACT_DATA.form.heading}
      </h3>

      <div className="space-y-4">
        {/* Name field */}
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-zinc-300"
          >
            {CONTACT_DATA.form.nameLabel}{" "}
            <span aria-hidden="true" className="text-teal-300">
              *
            </span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={values.name}
            onChange={(e) => handleChange("name", e.target.value)}
            placeholder={CONTACT_DATA.form.namePlaceholder}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            className={`w-full rounded-xl border bg-[#0f131c]/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors motion-reduce:transition-none ${
              errors.name ? "border-rose-400/70" : "border-white/10 hover:border-white/20"
            } ${FOCUS_RING}`}
          />
          {errors.name && (
            <p
              id="contact-name-error"
              role="alert"
              className="mt-1.5 font-mono text-xs text-rose-300"
            >
              {errors.name}
            </p>
          )}
        </div>

        {/* Email field */}
        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-zinc-300"
          >
            {CONTACT_DATA.form.emailLabel}{" "}
            <span aria-hidden="true" className="text-teal-300">
              *
            </span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={values.email}
            onChange={(e) => handleChange("email", e.target.value)}
            placeholder={CONTACT_DATA.form.emailPlaceholder}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            className={`w-full rounded-xl border bg-[#0f131c]/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors motion-reduce:transition-none ${
              errors.email ? "border-rose-400/70" : "border-white/10 hover:border-white/20"
            } ${FOCUS_RING}`}
          />
          {errors.email && (
            <p
              id="contact-email-error"
              role="alert"
              className="mt-1.5 font-mono text-xs text-rose-300"
            >
              {errors.email}
            </p>
          )}
        </div>

        {/* Message field */}
        <div>
          <label
            htmlFor="contact-message"
            className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-zinc-300"
          >
            {CONTACT_DATA.form.messageLabel}{" "}
            <span aria-hidden="true" className="text-teal-300">
              *
            </span>
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={4}
            required
            value={values.message}
            onChange={(e) => handleChange("message", e.target.value)}
            placeholder={CONTACT_DATA.form.messagePlaceholder}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "contact-message-error" : undefined}
            className={`w-full resize-y rounded-xl border bg-[#0f131c]/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors motion-reduce:transition-none ${
              errors.message ? "border-rose-400/70" : "border-white/10 hover:border-white/20"
            } ${FOCUS_RING}`}
          />
          {errors.message && (
            <p
              id="contact-message-error"
              role="alert"
              className="mt-1.5 font-mono text-xs text-rose-300"
            >
              {errors.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          className={`inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 to-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-indigo-500/20 transition-opacity hover:opacity-95 motion-reduce:transition-none ${FOCUS_RING}`}
        >
          {CONTACT_DATA.form.submitLabel}
        </button>
      </div>
    </form>
  );
}
