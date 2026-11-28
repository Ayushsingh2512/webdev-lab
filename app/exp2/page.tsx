const STATS = [
  { value: "68%", label: "Tickets resolved on first reply" },
  { value: "< 90s", label: "Median AI draft turnaround" },
  { value: "4.9 / 5", label: "Average customer satisfaction" },
  { value: "24 / 7", label: "Coverage across 30+ languages" },
];

const FEATURES = [
  {
    emoji: "⚡",
    title: "Instant Reply Drafts",
    description:
      "Generates accurate, on-brand responses in seconds using your help docs and past resolved tickets.",
  },
  {
    emoji: "🏷️",
    title: "Smart Ticket Triage",
    description:
      "Automatically tags billing, bug, and refund requests and routes urgent issues to the right owner.",
  },
  {
    emoji: "📚",
    title: "Live Knowledge Sync",
    description:
      "Stays up to date with your Notion, Help Scout, and product docs without manual re-training.",
  },
  {
    emoji: "🛡️",
    title: "Guardrails & Citations",
    description:
      "Links every claim to an approved policy page and flags low-confidence drafts for human review.",
  },
  {
    emoji: "🌍",
    title: "Multilingual Support",
    description:
      "Reads and replies fluently in over 30 languages while keeping your team's tone consistent.",
  },
  {
    emoji: "📊",
    title: "CSAT & Deflection Insights",
    description:
      "Spots recurring customer pain points and measures time saved across your support queue.",
  },
];

const PRICING_TIERS = [
  {
    name: "Starter",
    price: "$29",
    period: "/ month",
    description: "For solo founders and lean teams getting off spreadsheets.",
    features: [
      "Up to 500 AI-assisted tickets / mo",
      "2 team seats included",
      "Email & Help Scout integration",
      "Standard knowledge base sync",
    ],
    cta: "Start free trial",
    popular: false,
  },
  {
    name: "Growth",
    price: "$79",
    period: "/ month",
    description: "For growing support teams automating triage and drafts.",
    features: [
      "Up to 3,000 AI-assisted tickets / mo",
      "10 team seats included",
      "Auto-tagging, routing & SLAs",
      "Multilingual replies & CSAT analytics",
    ],
    cta: "Start free trial",
    popular: true,
  },
  {
    name: "Scale",
    price: "$199",
    period: "/ month",
    description: "For high-volume teams needing custom workflows and controls.",
    features: [
      "Unlimited AI-assisted tickets",
      "Unlimited team seats",
      "Custom API webhooks & SSO",
      "Dedicated onboarding specialist",
    ],
    cta: "Contact sales",
    popular: false,
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Orbit AI cut our Monday morning backlog in half. Our two-person support team now answers 90% of shipping and billing questions in under two minutes.",
    author: "Maya Lin",
    role: "Head of Operations, Finch Goods",
  },
  {
    quote:
      "The citation guardrails sold us. Every draft shows the exact policy paragraph it pulled from, so new hires can ship replies with confidence.",
    author: "Daniel Brooks",
    role: "Co-founder, Ledgerly",
  },
  {
    quote:
      "We connected our Notion docs in ten minutes and saw our CSAT climb from 4.4 to 4.9 within the first month.",
    author: "Priya Nair",
    role: "Customer Experience Lead, CraftFlow",
  },
];

/**
 * Orbit AI B2B SaaS landing page at /exp2 built with Bootstrap 5.
 */
export default function Exp2OrbitAiPage() {
  return (
    <div className="d-flex flex-column min-vh-100">
      {/* 1. Sticky Dark Navbar */}
      <header className="sticky-top">
        <nav
          className="navbar navbar-expand-lg navbar-dark exp2-navbar py-3"
          aria-label="Primary navigation"
        >
          <div className="container">
            <a className="navbar-brand fw-bold d-flex align-items-center gap-2" href="#top">
              <span
                className="badge rounded-pill text-bg-primary"
                aria-hidden="true"
              >
                O
              </span>
              <span>Orbit AI</span>
            </a>

            <button
              className="navbar-toggler"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#orbitNavbar"
              aria-controls="orbitNavbar"
              aria-expanded="false"
              aria-label="Toggle navigation menu"
            >
              <span className="navbar-toggler-icon" />
            </button>

            <div className="collapse navbar-collapse" id="orbitNavbar">
              <ul className="navbar-nav ms-auto mb-2 mb-lg-0 align-items-lg-center gap-lg-2">
                <li className="nav-item">
                  <a className="nav-link" href="#features">
                    Features
                  </a>
                </li>
                <li className="nav-item">
                  <a className="nav-link" href="#pricing">
                    Pricing
                  </a>
                </li>
                <li className="nav-item">
                  <a className="nav-link" href="#testimonials">
                    Testimonials
                  </a>
                </li>
                <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
                  <a className="btn btn-primary px-3 fw-semibold" href="#cta">
                    Start free
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </nav>
      </header>

      <main id="top" className="flex-grow-1">
        {/* 2. Hero Section */}
        <section className="exp2-hero py-5">
          <div className="container py-lg-5">
            <div className="row align-items-center g-5">
              <div className="col-12 col-lg-6">
                <span className="badge rounded-pill text-bg-light text-primary fw-semibold mb-3 px-3 py-2">
                  AI Support Copilot for Small Businesses
                </span>
                <h1 className="display-5 fw-bold lh-sm mb-3 text-white">
                  Answer customer tickets in seconds, not hours.
                </h1>
                <p className="lead exp2-hero-subtitle mb-4">
                  Orbit AI connects to your help docs and inbox to draft accurate,
                  policy-backed replies—so small teams deliver enterprise-speed
                  support without adding headcount.
                </p>
                <div className="d-flex flex-column flex-sm-row gap-3">
                  <a href="#pricing" className="btn btn-primary btn-lg fw-semibold px-4">
                    Start 14-day free trial
                  </a>
                  <a
                    href="#features"
                    className="btn btn-outline-light btn-lg fw-semibold px-4"
                  >
                    See how it works
                  </a>
                </div>
              </div>

              {/* Mock Dashboard Visual built with simple divs */}
              <div className="col-12 col-lg-6">
                <div
                  className="exp2-mockup rounded-4 overflow-hidden"
                  aria-label="Orbit AI support copilot dashboard preview"
                >
                  <div className="exp2-mockup-topbar px-3 py-2 d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-2">
                      <span className="exp2-mockup-dot bg-danger" />
                      <span className="exp2-mockup-dot bg-warning" />
                      <span className="exp2-mockup-dot bg-success" />
                    </div>
                    <span className="small text-secondary font-monospace">
                      inbox.orbit-ai.app
                    </span>
                  </div>

                  <div className="p-3 p-sm-4">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <div className="small text-info fw-semibold">
                          Ticket #4821 · Billing
                        </div>
                        <div className="fw-semibold text-white">
                          Invoice VAT update request
                        </div>
                      </div>
                      <span className="badge text-bg-success">98% Match</span>
                    </div>

                    <div className="exp2-mockup-card rounded-3 p-3 mb-3">
                      <div className="small text-secondary mb-1">
                        Customer message
                      </div>
                      <div className="small text-light">
                        &ldquo;Hi team, can we add our EU VAT ID to last
                        month&apos;s invoice and re-download the PDF?&rdquo;
                      </div>
                    </div>

                    <div className="exp2-mockup-card rounded-3 p-3 border-primary">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="small fw-semibold text-info">
                          ✨ Orbit Copilot Draft
                        </span>
                        <span className="badge text-bg-primary">
                          Source: Billing Policy
                        </span>
                      </div>
                      <div className="small text-light mb-3">
                        &ldquo;Happy to help! You can add your VAT ID under
                        Settings → Billing → Tax Details, and all past PDFs
                        regenerate automatically.&rdquo;
                      </div>
                      <div className="d-flex gap-2">
                        <span className="btn btn-sm btn-primary disabled">
                          Send reply
                        </span>
                        <span className="btn btn-sm btn-outline-light disabled">
                          Edit draft
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Stats Strip */}
        <section className="bg-light border-bottom py-5" aria-label="Key metrics">
          <div className="container">
            <div className="row row-cols-2 row-cols-lg-4 g-4 text-center">
              {STATS.map((stat) => (
                <div key={stat.label} className="col">
                  <div className="display-6 fw-bold text-primary">
                    {stat.value}
                  </div>
                  <p className="mb-0 text-secondary small mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Features Section */}
        <section id="features" className="py-5">
          <div className="container py-lg-4">
            <div className="text-center mx-auto mb-5" style={{ maxWidth: "640px" }}>
              <span className="text-uppercase fw-semibold small text-primary">
                Features
              </span>
              <h2 className="fw-bold mt-2 mb-3">
                Built for fast, accurate customer support
              </h2>
              <p className="text-secondary mb-0">
                Everything your team needs to triage incoming requests, draft
                grounded answers, and keep customers happy.
              </p>
            </div>

            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
              {FEATURES.map((feature) => (
                <div key={feature.title} className="col">
                  <div className="card h-100 border-0 shadow-sm rounded-4">
                    <div className="card-body p-4">
                      <div className="exp2-feature-icon mb-3" aria-hidden="true">
                        {feature.emoji}
                      </div>
                      <h3 className="h5 fw-bold mb-2">{feature.title}</h3>
                      <p className="card-text text-secondary mb-0">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Pricing Section */}
        <section id="pricing" className="bg-light py-5 border-top border-bottom">
          <div className="container py-lg-4">
            <div className="text-center mx-auto mb-5" style={{ maxWidth: "600px" }}>
              <span className="text-uppercase fw-semibold small text-primary">
                Pricing
              </span>
              <h2 className="fw-bold mt-2 mb-3">
                Simple plans that scale with your inbox
              </h2>
              <p className="text-secondary mb-0">
                Start with a 14-day free trial. No credit card required.
              </p>
            </div>

            <div className="row row-cols-1 row-cols-lg-3 g-4 align-items-stretch">
              {PRICING_TIERS.map((tier) => (
                <div key={tier.name} className="col">
                  <div
                    className={`card h-100 rounded-4 ${
                      tier.popular
                        ? "border-primary border-2 shadow"
                        : "border-0 shadow-sm"
                    }`}
                  >
                    <div className="card-body p-4 d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <h3 className="h5 fw-bold mb-0">{tier.name}</h3>
                        {tier.popular && (
                          <span className="badge text-bg-primary rounded-pill px-3 py-2">
                            Popular
                          </span>
                        )}
                      </div>

                      <p className="text-secondary small mb-4">
                        {tier.description}
                      </p>

                      <div className="mb-4">
                        <span className="display-6 fw-bold">{tier.price}</span>
                        <span className="text-secondary ms-1">{tier.period}</span>
                      </div>

                      <ul className="list-unstyled d-flex flex-column gap-2 mb-4 flex-grow-1">
                        {tier.features.map((item) => (
                          <li key={item} className="d-flex align-items-start gap-2 small">
                            <span className="text-primary fw-bold" aria-hidden="true">
                              ✓
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <a
                        href="#cta"
                        className={`btn w-100 fw-semibold ${
                          tier.popular ? "btn-primary" : "btn-outline-primary"
                        }`}
                      >
                        {tier.cta}
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Testimonials Carousel */}
        <section id="testimonials" className="py-5">
          <div className="container py-lg-4">
            <div className="text-center mx-auto mb-4" style={{ maxWidth: "600px" }}>
              <span className="text-uppercase fw-semibold small text-primary">
                Testimonials
              </span>
              <h2 className="fw-bold mt-2">Loved by lean support teams</h2>
            </div>

            <div
              id="orbitTestimonialsCarousel"
              className="carousel carousel-dark slide mx-auto"
              data-bs-ride="carousel"
              style={{ maxWidth: "780px" }}
            >
              <div className="carousel-indicators">
                {TESTIMONIALS.map((item, index) => (
                  <button
                    key={item.author}
                    type="button"
                    data-bs-target="#orbitTestimonialsCarousel"
                    data-bs-slide-to={index}
                    className={index === 0 ? "active" : undefined}
                    aria-current={index === 0 ? "true" : undefined}
                    aria-label={`Slide ${index + 1}: ${item.author}`}
                  />
                ))}
              </div>

              <div className="carousel-inner pb-5">
                {TESTIMONIALS.map((item, index) => (
                  <div
                    key={item.author}
                    className={`carousel-item ${index === 0 ? "active" : ""}`}
                  >
                    <div className="card border-0 bg-light rounded-4 p-4 p-md-5 text-center mx-3 mx-md-5">
                      <blockquote className="blockquote mb-3 fs-5">
                        &ldquo;{item.quote}&rdquo;
                      </blockquote>
                      <figcaption className="blockquote-footer mb-0">
                        <strong className="text-dark">{item.author}</strong> —{" "}
                        {item.role}
                      </figcaption>
                    </div>
                  </div>
                ))}
              </div>

              <button
                className="carousel-control-prev"
                type="button"
                data-bs-target="#orbitTestimonialsCarousel"
                data-bs-slide="prev"
                aria-label="Previous testimonial"
              >
                <span className="carousel-control-prev-icon" aria-hidden="true" />
              </button>
              <button
                className="carousel-control-next"
                type="button"
                data-bs-target="#orbitTestimonialsCarousel"
                data-bs-slide="next"
                aria-label="Next testimonial"
              >
                <span className="carousel-control-next-icon" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* 7a. Final CTA Band */}
        <section id="cta" className="exp2-cta-band py-5">
          <div className="container py-lg-3 text-center">
            <div className="mx-auto" style={{ maxWidth: "640px" }}>
              <h2 className="fw-bold mb-3 text-white">
                Ready to clear your support queue?
              </h2>
              <p className="exp2-hero-subtitle mb-4">
                Connect your inbox in under five minutes and let Orbit AI draft
                your next 500 customer replies for free.
              </p>
              <a href="#pricing" className="btn btn-light btn-lg fw-semibold px-4 text-primary">
                Start your free trial
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* 7b. Four-Column Footer */}
      <footer className="exp2-footer py-5">
        <div className="container">
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
            <div className="col">
              <div className="fw-bold text-white fs-5 mb-2">Orbit AI</div>
              <p className="small mb-0">
                AI customer-support copilot built for small businesses that care
                about fast, human-quality replies.
              </p>
            </div>

            <div className="col">
              <h3 className="h6 text-white fw-semibold mb-3">Product</h3>
              <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
                <li>
                  <a href="#features">Features</a>
                </li>
                <li>
                  <a href="#pricing">Pricing</a>
                </li>
                <li>
                  <a href="#testimonials">Testimonials</a>
                </li>
              </ul>
            </div>

            <div className="col">
              <h3 className="h6 text-white fw-semibold mb-3">Solutions</h3>
              <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
                <li>
                  <a href="#features">E-commerce Support</a>
                </li>
                <li>
                  <a href="#features">SaaS Onboarding</a>
                </li>
                <li>
                  <a href="#features">Billing &amp; Refunds</a>
                </li>
              </ul>
            </div>

            <div className="col">
              <h3 className="h6 text-white fw-semibold mb-3">Company</h3>
              <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
                <li>
                  <a href="#cta">Start Free Trial</a>
                </li>
                <li>
                  <a href="mailto:hello@orbit-ai.example">hello@orbit-ai.example</a>
                </li>
                <li>
                  <span className="text-secondary">&copy; 2026 Orbit AI Inc.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
