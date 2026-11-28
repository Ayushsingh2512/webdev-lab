import type { Metadata } from "next";
import { ContactForm } from "../_components/ContactForm";
import { CONTACT_FAQS } from "../_data/academy";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact BrightPath Academy admissions, read frequently asked questions, or submit an inquiry.",
};

export default function Exp4ContactPage() {
  return (
    <div>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Admissions &amp; Support
            </span>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Contact BrightPath Academy
            </h1>
            <p className="mt-3 text-base text-slate-600">
              Questions about upcoming cohorts, diagnostic assessments, or
              mentorship tiers? Reach out and an advisor will reply within one
              business day.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left column: Institute details + FAQ */}
          <div className="space-y-8 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">
                Institute Details
              </h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="font-semibold text-slate-700">Admissions Email</dt>
                  <dd className="text-slate-600">
                    admissions@brightpath-academy.example
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-700">Office Hours</dt>
                  <dd className="text-slate-600">
                    Mon – Sat, 9:00 AM – 6:30 PM IST
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-700">Campus &amp; Live Hub</dt>
                  <dd className="text-slate-600">
                    240 Knowledge Park, Bengaluru &amp; Live Online Cohorts
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">
                Frequently Asked Questions
              </h2>
              <dl className="mt-4 space-y-4">
                {CONTACT_FAQS.map((faq) => (
                  <div key={faq.question} className="border-t border-slate-100 pt-3 first:border-t-0 first:pt-0">
                    <dt className="text-sm font-semibold text-slate-900">
                      {faq.question}
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-slate-600">
                      {faq.answer}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Right column: Full Contact Form */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
