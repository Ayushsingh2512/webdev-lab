import {
  ABOUT_DATA,
  CONTACT_DATA,
  FOOTER_DATA,
  HERO_DATA,
  PROJECTS_DATA,
} from "./data";
import { ContactForm } from "./components/ContactForm";
import { Navbar } from "./components/Navbar";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0d12]";

/**
 * Personal portfolio page for Ayush Singh at /exp1.
 * Semantic landmarks: header/nav (Navbar), main (4 sections), footer.
 */
export default function Exp1PortfolioPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#0b0d12] text-zinc-100">
      {/* Skip link for keyboard navigation */}
      <a
        href="#main-content"
        className={`sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-teal-400 focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-slate-950 ${FOCUS_RING}`}
      >
        Skip to main content
      </a>

      {/* Ambient indigo & teal radial glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 h-[30rem] w-[46rem] -translate-x-1/2 rounded-full bg-indigo-500/15 blur-[130px]" />
        <div className="absolute top-[28rem] -right-32 h-[24rem] w-[32rem] rounded-full bg-teal-500/10 blur-[120px]" />
        <div className="absolute bottom-0 -left-24 h-[22rem] w-[28rem] rounded-full bg-indigo-600/10 blur-[120px]" />
      </div>

      <Navbar />

      <main
        id="main-content"
        className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pb-20 sm:px-6 lg:px-8"
      >
        {/* 1. Hero Section */}
        <section
          id="hero"
          aria-labelledby="hero-heading"
          className="scroll-mt-24 py-16 sm:py-24 lg:py-28"
        >
          <div className="max-w-3xl">
            {/* Availability pill */}
            <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-teal-400/25 bg-teal-500/10 px-3.5 py-1.5 backdrop-blur-md">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-300" />
              </span>
              <span className="font-mono text-xs font-medium text-teal-200">
                {HERO_DATA.availability}
              </span>
            </div>

            <p className="mb-2 font-mono text-xs uppercase tracking-widest text-indigo-300/90">
              {HERO_DATA.eyebrow}
            </p>

            {/* Single <h1> on the page */}
            <h1
              id="hero-heading"
              className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl"
            >
              {HERO_DATA.name}
            </h1>

            {/* Section <h2> representing the target role */}
            <h2 className="mt-3 bg-gradient-to-r from-indigo-300 via-teal-200 to-indigo-200 bg-clip-text text-xl font-semibold tracking-tight text-transparent sm:text-2xl lg:text-3xl">
              {HERO_DATA.role}
            </h2>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              {HERO_DATA.tagline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href={HERO_DATA.primaryCta.href}
                className={`inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 to-teal-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-indigo-500/20 transition-opacity hover:opacity-95 motion-reduce:transition-none ${FOCUS_RING}`}
              >
                {HERO_DATA.primaryCta.label}
              </a>
              <a
                href={HERO_DATA.secondaryCta.href}
                className={`inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-medium text-zinc-100 backdrop-blur-md transition-colors hover:border-teal-400/40 hover:bg-white/[0.08] motion-reduce:transition-none ${FOCUS_RING}`}
              >
                {HERO_DATA.secondaryCta.label}
              </a>
            </div>
          </div>
        </section>

        {/* 2. Projects Section */}
        <section
          id="projects"
          aria-labelledby="projects-heading"
          className="scroll-mt-24 border-t border-white/10 py-16 sm:py-20"
        >
          <div className="mb-10 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-teal-300/90">
              {PROJECTS_DATA.eyebrow}
            </p>
            <h2
              id="projects-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              {PROJECTS_DATA.heading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400 sm:text-base">
              {PROJECTS_DATA.subheading}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PROJECTS_DATA.items.map((project) => (
              <article
                key={project.id}
                className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md transition-colors hover:border-indigo-400/35 hover:bg-white/[0.05] motion-reduce:transition-none"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-xl"
                    >
                      {project.emoji}
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-xs text-zinc-400">
                      {project.year}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-white">
                    {project.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                    {project.description}
                  </p>
                </div>

                <div className="mt-6 space-y-4">
                  <ul
                    aria-label={`${project.title} technologies`}
                    className="flex flex-wrap gap-1.5"
                  >
                    {project.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-lg border border-indigo-400/20 bg-indigo-500/10 px-2.5 py-1 font-mono text-[11px] text-indigo-200"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>

                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 rounded-lg font-mono text-xs font-medium text-teal-300 transition-colors hover:text-teal-200 motion-reduce:transition-none ${FOCUS_RING}`}
                  >
                    <span>{project.linkLabel}</span>
                    <span aria-hidden="true">-&gt;</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 3. About Section */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="scroll-mt-24 border-t border-white/10 py-16 sm:py-20"
        >
          <div className="mb-10 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-teal-300/90">
              {ABOUT_DATA.eyebrow}
            </p>
            <h2
              id="about-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              {ABOUT_DATA.heading}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            {/* Bio & Skills card */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md sm:p-8 md:col-span-6">
              <div className="space-y-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
                {ABOUT_DATA.bio.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-8 border-t border-white/10 pt-6">
                <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-zinc-400">
                  {ABOUT_DATA.skillsHeading}
                </h3>
                <ul className="flex flex-wrap gap-2">
                  {ABOUT_DATA.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-xl border border-teal-400/20 bg-teal-500/10 px-3 py-1.5 font-mono text-xs font-medium text-teal-200"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Education & Certifications Timeline card */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md sm:p-8 md:col-span-6">
              <h3 className="mb-6 font-mono text-xs uppercase tracking-wider text-zinc-400">
                {ABOUT_DATA.timelineHeading}
              </h3>

              <ol className="relative space-y-6 border-l border-white/15 pl-6">
                {ABOUT_DATA.timeline.map((item) => (
                  <li key={item.id} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border border-teal-300 bg-[#0b0d12]"
                    />
                    <span className="inline-block rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-indigo-200">
                      {item.period}
                    </span>
                    <h4 className="mt-2 text-base font-semibold text-white">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-sm text-zinc-400">
                      {item.subtitle}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 4. Contact Section */}
        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="scroll-mt-24 border-t border-white/10 py-16 sm:py-20"
        >
          <div className="mb-10 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-teal-300/90">
              {CONTACT_DATA.eyebrow}
            </p>
            <h2
              id="contact-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              {CONTACT_DATA.heading}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            {/* Left column: Direct contact links */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md sm:p-8 md:col-span-5">
              <div>
                <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
                  {CONTACT_DATA.intro}
                </p>

                <ul className="mt-8 space-y-3">
                  {CONTACT_DATA.links.map((item) => (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        target={item.external ? "_blank" : undefined}
                        rel={item.external ? "noopener noreferrer" : undefined}
                        className={`flex flex-col rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 transition-colors hover:border-teal-400/35 hover:bg-white/[0.05] motion-reduce:transition-none ${FOCUS_RING}`}
                      >
                        <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                          {item.label}
                        </span>
                        <span className="mt-0.5 break-all text-sm font-medium text-zinc-100">
                          {item.value}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right column: Validated front-end form */}
            <div className="md:col-span-7">
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-[#0b0d12]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-6 text-xs text-zinc-400 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p className="font-mono">
            &copy; {FOOTER_DATA.year} {FOOTER_DATA.name}
          </p>
          <p>{FOOTER_DATA.note}</p>
        </div>
      </footer>
    </div>
  );
}
