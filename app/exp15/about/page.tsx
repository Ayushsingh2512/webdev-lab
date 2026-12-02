import type { Metadata } from "next";
import { ACADEMY_MENTORS, ACADEMY_VALUES } from "@/app/exp4/_data/academy";

export const metadata: Metadata = {
  title: "About",
  description:
    "BrightPath AI story, four core values, and the mentors leading our cohorts.",
};

export default function Exp15AboutPage() {
  return (
    <div>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Our Story
            </span>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Built to replace crowded lecture halls with focused mentorship.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              BrightPath AI combines live 12-student cohorts, weekly graded
              problem sets, and an authenticated AI toolkit for content
              creation, instant helpdesk answers, and visual accessibility.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Our Four Core Values
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ACADEMY_VALUES.map((value, index) => (
            <article
              key={value.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <span className="text-xs font-bold text-teal-700">
                0{index + 1}
              </span>
              <h3 className="mt-2 text-base font-bold text-slate-900">
                {value.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {value.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Meet Your Mentors
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ACADEMY_MENTORS.map((mentor) => (
              <article
                key={mentor.name}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
              >
                <div
                  aria-hidden="true"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-teal-700 text-sm font-bold text-white"
                >
                  {mentor.name
                    .split(" ")
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join("")}
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  {mentor.name}
                </h3>
                <p className="text-xs font-semibold text-teal-700">
                  {mentor.role}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {mentor.bio}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
