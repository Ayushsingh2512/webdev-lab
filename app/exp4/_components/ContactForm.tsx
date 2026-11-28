"use client";

import { useRef, useState, type FormEvent } from "react";
import { CONTACT_SUBJECTS } from "../_data/academy";
import {
  hasErrors,
  validateContact,
  type ContactErrors,
  type ContactField,
  type ContactValues,
} from "../_lib/validation";

const INITIAL_VALUES: ContactValues = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

/**
 * Contact form for /exp4/contact.
 * Uses pure validation from _lib/validation.ts, links errors via aria-describedby,
 * announces errors with role="alert", and focuses the first invalid field.
 */
export function ContactForm() {
  const [values, setValues] = useState<ContactValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const subjectRef = useRef<HTMLSelectElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const focusFirstInvalid = (nextErrors: ContactErrors) => {
    const order: {
      field: ContactField;
      ref: React.RefObject<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null>;
    }[] = [
      { field: "name", ref: nameRef },
      { field: "email", ref: emailRef },
      { field: "phone", ref: phoneRef },
      { field: "subject", ref: subjectRef },
      { field: "message", ref: messageRef },
    ];

    const first = order.find((entry) => Boolean(nextErrors[entry.field]));
    first?.ref.current?.focus();
  };

  const handleFieldChange = (field: ContactField, nextValue: string) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateContact(values);

    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      setSubmitted(false);
      focusFirstInvalid(nextErrors);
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
        className="rounded-2xl border border-teal-200 bg-teal-50 p-6 sm:p-8"
      >
        <span className="inline-block rounded-full bg-teal-700 px-3 py-1 text-xs font-semibold text-white">
          Inquiry Received
        </span>
        <h3 className="mt-3 text-xl font-bold text-slate-900">
          Thank you for contacting BrightPath Academy
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          Your message passed validation and is ready for an academic advisor.
          We typically reply within one business day.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className={`mt-5 inline-flex items-center rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 ${FOCUS_RING}`}
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <h2 className="text-xl font-bold text-slate-900">Send us a message</h2>
      <p className="mt-1 text-sm text-slate-600">
        Tell us about your learning goals and preferred cohort.
      </p>

      <div className="mt-6 space-y-4">
        {/* Name */}
        <div>
          <label
            htmlFor="bp-contact-name"
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            Full name <span className="text-rose-600">*</span>
          </label>
          <input
            ref={nameRef}
            id="bp-contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={values.name}
            onChange={(e) => handleFieldChange("name", e.target.value)}
            placeholder="Aarav Sharma"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "bp-contact-name-error" : undefined}
            className={`w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 ${
              errors.name ? "border-rose-500" : "border-slate-300"
            } ${FOCUS_RING}`}
          />
          {errors.name && (
            <p
              id="bp-contact-name-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {errors.name}
            </p>
          )}
        </div>

        {/* Email & Phone */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="bp-contact-email"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              Email address <span className="text-rose-600">*</span>
            </label>
            <input
              ref={emailRef}
              id="bp-contact-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={values.email}
              onChange={(e) => handleFieldChange("email", e.target.value)}
              placeholder="aarav@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "bp-contact-email-error" : undefined}
              className={`w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 ${
                errors.email ? "border-rose-500" : "border-slate-300"
              } ${FOCUS_RING}`}
            />
            {errors.email && (
              <p
                id="bp-contact-email-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-600"
              >
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="bp-contact-phone"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              Phone <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              ref={phoneRef}
              id="bp-contact-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={values.phone}
              onChange={(e) => handleFieldChange("phone", e.target.value)}
              placeholder="+1 (555) 234-5678"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "bp-contact-phone-error" : undefined}
              className={`w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 ${
                errors.phone ? "border-rose-500" : "border-slate-300"
              } ${FOCUS_RING}`}
            />
            {errors.phone && (
              <p
                id="bp-contact-phone-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-600"
              >
                {errors.phone}
              </p>
            )}
          </div>
        </div>

        {/* Subject */}
        <div>
          <label
            htmlFor="bp-contact-subject"
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            Subject <span className="text-rose-600">*</span>
          </label>
          <select
            ref={subjectRef}
            id="bp-contact-subject"
            name="subject"
            required
            value={values.subject}
            onChange={(e) => handleFieldChange("subject", e.target.value)}
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={errors.subject ? "bp-contact-subject-error" : undefined}
            className={`w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 ${
              errors.subject ? "border-rose-500" : "border-slate-300"
            } ${FOCUS_RING}`}
          >
            <option value="">Select a topic...</option>
            {CONTACT_SUBJECTS.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
          {errors.subject && (
            <p
              id="bp-contact-subject-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {errors.subject}
            </p>
          )}
        </div>

        {/* Message */}
        <div>
          <label
            htmlFor="bp-contact-message"
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            Message <span className="text-rose-600">*</span>
          </label>
          <textarea
            ref={messageRef}
            id="bp-contact-message"
            name="message"
            rows={4}
            required
            value={values.message}
            onChange={(e) => handleFieldChange("message", e.target.value)}
            placeholder="Share your current background, target course, or questions (at least 10 characters)..."
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "bp-contact-message-error" : undefined}
            className={`w-full resize-y rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 ${
              errors.message ? "border-rose-500" : "border-slate-300"
            } ${FOCUS_RING}`}
          />
          {errors.message && (
            <p
              id="bp-contact-message-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {errors.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          className={`inline-flex w-full items-center justify-center rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-800 ${FOCUS_RING}`}
        >
          Submit Inquiry
        </button>
      </div>
    </form>
  );
}
