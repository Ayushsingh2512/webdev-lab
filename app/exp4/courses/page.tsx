import type { Metadata } from "next";
import Link from "next/link";
import { ALL_COURSES, PACKAGE_TIERS } from "../_data/academy";

export const metadata: Metadata = {
  title: "Courses",
  description:
    "Explore BrightPath Academy's six core courses and three flexible learning packages.",
};

export default function Exp4CoursesPage() {
  return (
    <div>
      {/* Header */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Curriculum
            </span>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Courses &amp; Learning Packages
            </h1>
            <p className="mt-3 text-base text-slate-600">
              Choose a subject track and pair it with the level of mentorship
              that matches your schedule.
            </p>
          </div>
        </div>
      </section>

      {/* Six Course Cards */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          All Six Courses
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_COURSES.map((course) => (
            <article
              key={course.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
                    {course.badge}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {course.duration}
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-slate-900">
                  {course.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {course.description}
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-sm font-bold text-slate-900">
                  From {course.fromPrice}
                </span>
                <Link
                  href="/exp4/contact"
                  className="text-sm font-semibold text-teal-700 hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                >
                  Enroll -&gt;
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Three Package Tiers */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Package Tiers
            </h2>
            <p className="mt-1 text-sm text-slate-600 sm:text-base">
              Every course is available in three mentorship formats.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PACKAGE_TIERS.map((tier) => (
              <article
                key={tier.name}
                className={`flex flex-col justify-between rounded-2xl border p-6 shadow-sm ${
                  tier.featured
                    ? "border-teal-600 bg-teal-50/40 ring-1 ring-teal-600"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-slate-900">
                      {tier.name}
                    </h3>
                    {tier.featured && (
                      <span className="rounded-full bg-teal-700 px-2.5 py-0.5 text-xs font-semibold text-white">
                        Recommended
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    {tier.description}
                  </p>
                  <div className="mt-5">
                    <span className="text-3xl font-bold text-slate-900">
                      {tier.price}
                    </span>
                    <span className="text-sm text-slate-500"> {tier.period}</span>
                  </div>
                  <ul className="mt-5 space-y-2 text-sm text-slate-700">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <span className="font-bold text-teal-700" aria-hidden="true">
                          ✓
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/exp4/contact"
                  className={`mt-6 inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    tier.featured
                      ? "bg-teal-700 text-white hover:bg-teal-800"
                      : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  Choose {tier.name}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
