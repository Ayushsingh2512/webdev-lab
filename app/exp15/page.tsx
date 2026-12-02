import Link from "next/link";
import {
  HOME_COURSES_PREVIEW,
  LEARNING_PROCESS,
} from "@/app/exp4/_data/academy";

export default function Exp15HomePage() {
  return (
    <div>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-block rounded-full bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-800">
              BrightPath AI · Coaching + AI Learning Workspace
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Master STEM and AI with mentors and an integrated AI workspace.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Explore our small-cohort tracks or sign in to access the BrightPath
              AI Content Studio, Helpdesk Assistant, and Vision Captioner.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/exp15/courses"
                className="inline-flex items-center rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
              >
                Explore Courses
              </Link>
              <Link
                href="/exp15/login"
                className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Sign In to AI Workspace
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Popular Tracks
            </h2>
            <p className="mt-1 text-sm text-slate-600 sm:text-base">
              Focused, structured cohorts designed for measurable weekly growth.
            </p>
          </div>
          <Link
            href="/exp15/courses"
            className="text-sm font-semibold text-teal-700 hover:text-teal-800"
          >
            View all 6 courses -&gt;
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {HOME_COURSES_PREVIEW.map((course) => (
            <article
              key={course.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div>
                <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                  {course.category}
                </span>
                <h3 className="mt-3 text-lg font-bold text-slate-900">
                  {course.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {course.summary}
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-sm font-semibold text-slate-900">
                  From {course.fromPrice}
                </span>
                <Link
                  href="/exp15/courses"
                  className="text-sm font-semibold text-teal-700 hover:text-teal-800"
                >
                  Details
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            How BrightPath Works
          </h2>
          <ol className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {LEARNING_PROCESS.map((item) => (
              <li
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-xs font-bold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
