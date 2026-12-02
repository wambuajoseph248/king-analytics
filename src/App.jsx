import { useCallback, useEffect, useRef, useState } from "react";
import HeroChart from "./HeroChart.jsx";
import "./App.css";

const API_URL = "http://localhost:5000";
// const API_URL = "https://king-analytics-api.onrender.com";

const EMAIL = "wambuajoseph248@gmail.com";
const MPESA_NUMBER = "0740 372 481";
const whatsappLink = (text) =>
  "https://wa.me/254740372481?text=" + encodeURIComponent(text);
const WHATSAPP_URL = whatsappLink("Hello King Analytics, I need help with ");

// Shown in the hero. Keep only figures you can back up. Use [] to hide them.
const HIGHLIGHTS = [
  { value: "250+", label: "projects" },
  { value: "98%", label: "accuracy" },
  { value: "24/7", label: "support" },
];

const NAV_LINKS = [
  { href: "#what I do", label: "Services" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#about", label: "About" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
];

const STEPS = [
  {
    title: "Send your request",
    text: "Choose a service and describe what you need.",
  },
  {
    title: "Get a quotation",
    text: "We review your request and contact you with a price.",
  },
  {
    title: "Pay by M-Pesa or PayPal",
    text: "Pay once you have received your quotation.",
  },
  {
    title: "Receive your work",
    text: "We complete the project and share the results with you.",
  },
];

const FAQS = [
  {
    question: "How do I get a price?",
    answer:
      "Send a request with the form or on WhatsApp. We review it and contact you with a quotation.",
  },
  {
    question: "What should I include in my request?",
    answer:
      "Say what you need, what data or documents you already have, and your deadline.",
  },
  {
    question: "When do I pay?",
    answer:
      "After you receive your quotation. You can pay by M-Pesa or PayPal.",
  },
  {
    question: "Do you work with clients outside Kenya?",
    answer:
      "Yes. You can contact us from anywhere in the world and pay by PayPal.",
  },
  {
    question: "Who do you work with?",
    answer:
      "Students, researchers, entrepreneurs, startups and established organizations.",
  },
  {
    question: "Is my project kept confidential?",
    answer: "Yes. We treat client projects as confidential.",
  },
];

const ICON_PATHS = {
  bars: "M4 20V11M10 20V5M16 20v-7M22 20H2",
  document: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7",
  search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 21 21",
  database:
    "M4 6c0-4 16-4 16 0s-16 4-16 0zm0 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0",
  briefcase: "M3 8h18v12H3zM9 8V4h6v4M3 13h18",
  calendar: "M4 5h16v16H4zM4 10h16M8 3v4M16 3v4",
  line: "M3 3v18h18M6 16l5-6 4 3 5-7",
  sigma: "M18 5H6l7 7-7 7h12",
  bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11v1h6v-1a6 6 0 0 0-3-11z",
};

const SERVICE_ICONS = {
  "Data Analysis": "bars",
  "Project Writing": "document",
  "Research Services": "search",
  "Database Management": "database",
  "Business Analysis": "briefcase",
  Consultation: "calendar",
  "Data Visualization": "line",
  "Statistical Consulting": "sigma",
  "Business Intelligence": "bulb",
};

const EMPTY_BOOKING = {
  name: "",
  email: "",
  phone: "",
  service: "",
  message: "",
};

const formatServices = (list = []) =>
  list.map((service) => ({
    id: service.id,
    title: service.name,
    text:
      service.description || "Professional service provided by King Analytics.",
    icon: SERVICE_ICONS[service.name] || "bars",
  }));

function Icon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="26"
      height="26"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}


const SERVICE_VISUALS = {
  "Data Analysis": {
    images: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1200&q=85",
    ],
    description: "Turn raw information into clear findings that support confident decisions. We help organize, clean, analyse and interpret data for academic, operational and business needs.",
    deliverables: ["Cleaned and validated datasets", "Descriptive and diagnostic analysis", "Charts, dashboards and visual reports", "Clear interpretation and recommendations"],
  },
  "Statistical Consulting": {
    images: [
      "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=85",
    ],
    description: "Get practical guidance on choosing, applying and interpreting statistical methods. We support sound analysis from research design through to interpretation.",
    deliverables: ["Research design and sampling guidance", "Selection of appropriate statistical tests", "SPSS, Excel and related analysis support", "Interpretation of statistical outputs"],
  },
  "Research Services": {
    images: [
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1532619675605-1ede6c2ed2b0?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=85",
    ],
    description: "Build a stronger evidence base for your academic, organizational or business decisions through structured research support.",
    deliverables: ["Research questions and objectives", "Literature and document reviews", "Questionnaire and data-collection support", "Findings, discussion and recommendations"],
  },
  "Project Writing": {
    images: [
      "https://images.unsplash.com/photo-1456324504439-367cee3b3c32?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85",
    ],
    description: "Get structured support to plan, develop and refine project documents, reports and professional written work while retaining ownership of your ideas and requirements.",
    deliverables: ["Project outlines and work plans", "Document structuring and editing", "Report formatting and presentation", "Referencing and quality checks"],
  },
  "Database Management": {
    images: [
      "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=85",
    ],
    description: "Organize information so it is consistent, accessible and useful. We help with database design, data organization, maintenance and reporting workflows.",
    deliverables: ["Database structure and design support", "Data entry, cleaning and organization", "Queries and data extraction", "Documentation and maintenance guidance"],
  },
  "Business Analysis": {
    images: [
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=85",
    ],
    description: "Understand performance, identify opportunities and turn business questions into practical actions through structured analysis and clear reporting.",
    deliverables: ["Business needs and process review", "KPI and performance analysis", "Market and operational insights", "Actionable recommendations"],
  },
};

const FALLBACK_VISUAL = {
  images: [
    "https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=85",
  ],
  description: "King Analytics provides practical support tailored to your objectives, with a focus on clear communication and useful outcomes.",
  deliverables: ["Initial needs assessment", "Professional support tailored to your request", "Clear outputs and recommendations", "Confidential handling of your project"],
};

function getServiceVisual(service) {
  const title = service?.title || "";
  const exact = SERVICE_VISUALS[title];
  if (exact) return exact;
  if (/statistic/i.test(title)) return SERVICE_VISUALS["Statistical Consulting"];
  if (/research/i.test(title)) return SERVICE_VISUALS["Research Services"];
  if (/project|writing/i.test(title)) return SERVICE_VISUALS["Project Writing"];
  if (/database/i.test(title)) return SERVICE_VISUALS["Database Management"];
  if (/business/i.test(title)) return SERVICE_VISUALS["Business Analysis"];
  if (/data|intelligence|visual/i.test(title)) return SERVICE_VISUALS["Data Analysis"];
  return FALLBACK_VISUAL;
}

function ServiceCard({ service, onExplore }) {
  const visual = getServiceVisual(service);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(
      () => setSlide((current) => (current + 1) % visual.images.length),
      4200
    );
    return () => window.clearInterval(timer);
  }, [visual.images.length]);

  return (
    <article className="service-card service-card-image">
      <div className="service-card-slides" aria-hidden="true">
        {visual.images.map((image, index) => (
          <div
            className={`service-card-slide${slide === index ? " active" : ""}`}
            key={image}
            style={{ backgroundImage: `url("${image}")` }}
          />
        ))}
      </div>
      <div className="service-card-content">
        <div className="service-icon"><Icon name={service.icon} /></div>
        <h3>{service.title}</h3>
        <p>{service.text}</p>
        <button type="button" className="text-link service-explore" onClick={() => onExplore(service)}>
          Explore service <span aria-hidden="true">→</span>
        </button>
        <div className="service-slide-dots" aria-label={`Image ${slide + 1} of ${visual.images.length}`}>
          {visual.images.map((image, index) => (
            <span key={image} className={slide === index ? "active" : ""} />
          ))}
        </div>
      </div>
    </article>
  );
}

function CopyButton({ value, label }) {
  const [status, setStatus] = useState("Copy");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("Copied");
    } catch {
      setStatus("Select to copy");
    }
    setTimeout(() => setStatus("Copy"), 2500);
  };

  return (
    <button type="button" className="copy-button" onClick={copy}>
      <span aria-live="polite">{status}</span>
      <span className="visually-hidden"> {label}</span>
    </button>
  );
}

// What the visitor has typed, as a WhatsApp message
const bookingMessage = (booking) =>
  [
    "Hello King Analytics, I'd like a quotation.",
    booking.name && `Name: ${booking.name}`,
    booking.email && `Email: ${booking.email}`,
    booking.phone && `Phone: ${booking.phone}`,
    booking.service && `Service: ${booking.service}`,
    booking.message && `Details: ${booking.message}`,
  ]
    .filter(Boolean)
    .join("\n");

function App({ initialServices = [] }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const [services, setServices] = useState(() =>
    formatServices(initialServices)
  );
  const [servicesStatus, setServicesStatus] = useState(
    initialServices.length ? "ready" : "loading"
  );
  const [servicesSlow, setServicesSlow] = useState(false);
  const [activeService, setActiveService] = useState(null);
  const [activeServiceSlide, setActiveServiceSlide] = useState(0);

  const [booking, setBooking] = useState(EMPTY_BOOKING);
  const [bookingStatus, setBookingStatus] = useState({ type: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [sentRequest, setSentRequest] = useState(null);
  const confirmationRef = useRef(null);

  const [activeSection, setActiveSection] = useState("");
  const [inView, setInView] = useState({ home: true, booking: false });

  const loadServices = useCallback(async () => {
    setServicesStatus((current) => (current === "ready" ? current : "loading"));
    setServicesSlow(false);
    const slowTimer = setTimeout(() => setServicesSlow(true), 5000);

    try {
      const response = await fetch(`${API_URL}/api/services`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error("Unable to load services.");
      }

      setServices(formatServices(data.services));
      setServicesStatus("ready");
    } catch (error) {
      console.error("SERVICES ERROR:", error);
      // Keep showing the services we already have, if any
      setServicesStatus((current) => (current === "ready" ? current : "error"));
    } finally {
      clearTimeout(slowTimer);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  useEffect(() => {
    if (!activeService) return undefined;
    const images = getServiceVisual(activeService).images;
    const timer = window.setInterval(
      () => setActiveServiceSlide((current) => (current + 1) % images.length),
      3500
    );
    return () => window.clearInterval(timer);
  }, [activeService]);

  useEffect(() => {
    if (!activeService) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setActiveService(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [activeService]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const closeOnEscape = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  // Highlight the current menu link, and decide when to show the phone bar
  useEffect(() => {
    const current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(`#${entry.target.id}`);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    const visible = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setInView((previous) => ({
            ...previous,
            [entry.target.id]: entry.isIntersecting,
          }));
        });
      },
      // ignore the strip hidden behind the sticky header
      { rootMargin: "-74px 0px 0px 0px" }
    );

    document
      .querySelectorAll(".app main section[id]")
      .forEach((section) => current.observe(section));
    ["home", "booking"].forEach((id) =>
      visible.observe(document.getElementById(id))
    );

    return () => {
      current.disconnect();
      visible.disconnect();
    };
  }, []);

  // The confirmation is shorter than the form, so bring it back into view
  useEffect(() => {
    const heading = confirmationRef.current;
    if (!sentRequest || !heading) return;

    heading.focus({ preventScroll: true });
    heading.closest(".booking-card").scrollIntoView({ block: "center" });
  }, [sentRequest]);

  const handleBookingChange = (e) => {
    const { name, value } = e.target;
    setBooking((previous) => ({ ...previous, [name]: value }));
  };

  const chooseService = (title) => {
    setSentRequest(null);
    setBooking((previous) => ({ ...previous, service: title }));
  };

  const submitBooking = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setBookingStatus({ type: "loading", message: "Sending your request…" });

    const slowTimer = setTimeout(() => {
      setBookingStatus({
        type: "loading",
        message:
          "Still sending. This can take up to a minute, so please keep this page open.",
      });
    }, 6000);

    try {
      const response = await fetch(`${API_URL}/api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: booking.name.trim(),
          email: booking.email.trim(),
          phone: booking.phone.trim(),
          service: booking.service,
          message: booking.message.trim(),
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        throw new Error(
          data?.message ||
            "Your request was not sent. Try again, or send it on WhatsApp."
        );
      }

      setSentRequest({
        reference: data.booking?.id ? ` #${data.booking.id}` : "",
        service: booking.service,
      });
      setBookingStatus({ type: "", message: "" });
      setBooking(EMPTY_BOOKING);
    } catch (error) {
      console.error("BOOKING ERROR:", error);

      setBookingStatus({
        type: "error",
        // fetch throws a TypeError when the server cannot be reached
        message:
          error instanceof TypeError
            ? "We couldn't reach our booking system. Check your connection and try again, or send your request on WhatsApp."
            : error.message,
      });
    } finally {
      clearTimeout(slowTimer);
      setSubmitting(false);
    }
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="navbar">
        <div className="container nav-content">
          <a className="logo" href="#home" onClick={closeMenu}>
            <span aria-hidden="true">K</span> King Analytics
          </a>

          <button
            type="button"
            className="menu-button"
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? "Close" : "Menu"}
          </button>

          <nav
            id="site-nav"
            aria-label="Main"
            className={menuOpen ? "nav-links open" : "nav-links"}
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                aria-current={activeSection === link.href ? "true" : undefined}
              >
                {link.label}
              </a>
            ))}
            <a className="button primary" href="#booking" onClick={closeMenu}>
              Request a quote
            </a>
          </nav>
        </div>
      </header>

      <main id="main">
        <section id="home" className="hero">
          <div className="container hero-grid">
            <div>
              <h1>Transforming data into smart decisions.</h1>

              <p className="lead">
                King Analytics provides data analysis, research, project
                writing, database management and business analysis services in
                Kenya for individuals, businesses and organizations.
              </p>

              <div className="button-row">
                <a className="button primary" href="#booking">
                  Request a quote
                </a>
                <a className="button outline" href="#services">
                  See services
                </a>
              </div>

              {HIGHLIGHTS.length > 0 && (
                <dl className="highlights">
                  {HIGHLIGHTS.map((item) => (
                    <div key={item.label}>
                      <dt>{item.label}</dt>
                      <dd>{item.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            <HeroChart />
          </div>
        </section>

        <section id="services" className="section">
          <div className="container">
            <div className="section-heading">
              <h2>Data, research and business services</h2>
              <p>
                From raw data to a clear report. Pick the help you need and send
                us the details.
              </p>
            </div>

            {servicesStatus === "loading" && (
              <>
                <p className="notice" role="status">
                  {servicesSlow
                    ? "Still loading. This can take up to a minute."
                    : "Loading services…"}
                </p>
                <div className="services-grid" aria-hidden="true">
                  {[1, 2, 3, 4, 5, 6].map((item) => (
                    <div className="service-card skeleton" key={item}>
                      <span />
                      <span />
                      <span />
                    </div>
                  ))}
                </div>
              </>
            )}

            {servicesStatus === "error" && (
              <div className="notice error" role="alert">
                <p>
                  The service list didn't load. Try again, or tell us what you
                  need on WhatsApp.
                </p>
                <div className="button-row">
                  <button
                    type="button"
                    className="button primary"
                    onClick={loadServices}
                  >
                    Try again
                  </button>
                  <a
                    className="button outline"
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open WhatsApp
                  </a>
                </div>
              </div>
            )}

            {servicesStatus === "ready" && (
              <div className="services-grid">
                {services.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    onExplore={(selected) => {
                      setActiveService(selected);
                      setActiveServiceSlide(0);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {activeService && (
          <div
            className="service-modal-backdrop"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setActiveService(null);
            }}
          >
            <section
              className="service-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="service-modal-title"
            >
              <button
                type="button"
                className="service-modal-close"
                aria-label="Close service details"
                onClick={() => setActiveService(null)}
              >
                ×
              </button>
              <div className="service-modal-gallery">
                {getServiceVisual(activeService).images.map((image, index) => (
                  <div
                    key={image}
                    className={`service-modal-image${activeServiceSlide === index ? " active" : ""}`}
                    style={{ backgroundImage: `url("${image}")` }}
                    role="img"
                    aria-label={`${activeService.title} image ${index + 1}`}
                  />
                ))}
                <button
                  type="button"
                  className="service-slider-arrow previous"
                  aria-label="Previous image"
                  onClick={() => {
                    const count = getServiceVisual(activeService).images.length;
                    setActiveServiceSlide((current) => (current - 1 + count) % count);
                  }}
                >‹</button>
                <button
                  type="button"
                  className="service-slider-arrow next"
                  aria-label="Next image"
                  onClick={() => {
                    const count = getServiceVisual(activeService).images.length;
                    setActiveServiceSlide((current) => (current + 1) % count);
                  }}
                >›</button>
                <div className="service-modal-dots">
                  {getServiceVisual(activeService).images.map((image, index) => (
                    <button
                      type="button"
                      key={image}
                      aria-label={`Show image ${index + 1}`}
                      aria-pressed={activeServiceSlide === index}
                      className={activeServiceSlide === index ? "active" : ""}
                      onClick={() => setActiveServiceSlide(index)}
                    />
                  ))}
                </div>
              </div>
              <div className="service-modal-body">
                <p className="service-modal-eyebrow">KING ANALYTICS SERVICE</p>
                <h2 id="service-modal-title">{activeService.title}</h2>
                <p>{getServiceVisual(activeService).description}</p>
                <h3>What we can help you with</h3>
                <ul className="service-deliverables">
                  {getServiceVisual(activeService).deliverables.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="button primary"
                  onClick={() => {
                    chooseService(activeService.title);
                    setActiveService(null);
                    window.setTimeout(() => {
                      document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
                    }, 50);
                  }}
                >
                  Book this service
                </button>
              </div>
            </section>
          </div>
        )}

        <section id="how-it-works" className="section process">
          <div className="container">
            <div className="section-heading">
              <h2>How it works</h2>
              <p>Pay conveniently from Kenya or anywhere in the world.</p>
            </div>

            <ol className="steps">
              {STEPS.map((step) => (
                <li key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>

            <dl className="payment-methods">
              <div>
                <dt>M-Pesa</dt>
                <dd>
                  <span>{MPESA_NUMBER}</span>
                  <CopyButton value="0740372481" label="M-Pesa number" />
                </dd>
              </div>
              <div>
                <dt>PayPal</dt>
                <dd>
                  <span>{EMAIL}</span>
                  <CopyButton value={EMAIL} label="PayPal email" />
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section id="about" className="section">
          <div className="container two-column">
            <h2>Your partner for data and business solutions</h2>

            <div>
              <p>
                King Analytics is a digital consultancy that helps clients
                understand their data, complete research projects and make
                better business decisions.
              </p>
              <p>
                Whether you are a student, researcher, entrepreneur, startup or
                established organization, we provide practical solutions
                tailored to your objectives.
              </p>

              <ul className="check-list">
                <li>Professional analytical support</li>
                <li>Confidential client projects</li>
                <li>Clear and understandable reporting</li>
                <li>Flexible service engagement</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="faq" className="section faq-section">
          <div className="container two-column">
            <h2>Common questions</h2>
            <div>
              {FAQS.map((faq) => (
                <details key={faq.question}>
                  <summary>{faq.question}</summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="booking" className="section booking-section">
          <div className="container two-column">
            <div className="section-heading">
              <h2>Request a quote</h2>
              <p>Tell us what you need and we'll get back to you.</p>
              <p>
                Prefer to chat?{" "}
                <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">
                  Message us on WhatsApp
                </a>
                .
              </p>
            </div>

            {sentRequest ? (
              <div className="booking-card confirmation">
                <h3 ref={confirmationRef} tabIndex="-1">
                  Request{sentRequest.reference} sent
                </h3>
                <p>
                  King Analytics will review it and contact you with a
                  quotation.
                  {sentRequest.reference && " Keep your request number."}
                </p>
                <div className="button-row">
                  <a
                    className="button primary"
                    href={whatsappLink(
                      `Hello King Analytics, I sent request${sentRequest.reference} for ${sentRequest.service}.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Follow up on WhatsApp
                  </a>
                  <button
                    type="button"
                    className="button outline"
                    onClick={() => setSentRequest(null)}
                  >
                    Send another request
                  </button>
                </div>
              </div>
            ) : (
            <form className="booking-card" onSubmit={submitBooking}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="name">Full name</label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={booking.name}
                    onChange={handleBookingChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email address</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={booking.email}
                    onChange={handleBookingChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone number (optional)</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="07XX XXX XXX"
                  value={booking.phone}
                  onChange={handleBookingChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="service">Service required</label>
                <select
                  id="service"
                  name="service"
                  value={booking.service}
                  onChange={handleBookingChange}
                  required
                >
                  <option value="">
                    {servicesStatus === "loading"
                      ? "Loading services…"
                      : "Select a service"}
                  </option>
                  {services.map((service) => (
                    <option key={service.id} value={service.title}>
                      {service.title}
                    </option>
                  ))}
                </select>
                {servicesStatus === "error" && (
                  <p className="field-help">
                    Services didn't load, so this form can't be sent yet.{" "}
                    <button type="button" onClick={loadServices}>
                      Try again
                    </button>{" "}
                    or{" "}
                    <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">
                      use WhatsApp
                    </a>
                    .
                  </p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="message">Project description</label>
                <textarea
                  id="message"
                  name="message"
                  rows="5"
                  placeholder="What do you need, and when do you need it?"
                  value={booking.message}
                  onChange={handleBookingChange}
                  required
                />
              </div>

              <button
                className="button primary full"
                type="submit"
                disabled={submitting}
              >
                {submitting ? "Sending…" : "Send request"}
              </button>

              <a
                className="button outline full whatsapp-send"
                href={whatsappLink(bookingMessage(booking))}
                target="_blank"
                rel="noreferrer"
              >
                Send on WhatsApp instead
              </a>

              <div role="status">
                {bookingStatus.message && (
                  <p className={`booking-status ${bookingStatus.type}`}>
                    {bookingStatus.message}
                  </p>
                )}
              </div>
            </form>
            )}
          </div>
        </section>

        <section id="contact" className="section contact-section">
          <div className="container">
            <h2>Have a dataset, research project or business challenge?</h2>
            <p>Let's discuss it.</p>

            <div className="button-row">
              <a
                className="button light"
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
              >
                Message us on WhatsApp
              </a>
              <a className="button outline-light" href={`mailto:${EMAIL}`}>
                Send an email
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-content">
          <div>
            <a className="logo" href="#home">
              <span aria-hidden="true">K</span> King Analytics
            </a>
            <p>Data, research and strategy.</p>
          </div>

          <ul>
            <li>
              <a href="tel:+254740372481">{MPESA_NUMBER}</a>
            </li>
            <li>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </li>
          </ul>

          <p suppressHydrationWarning>
            © {new Date().getFullYear()} King Analytics. All rights reserved.
          </p>
        </div>
      </footer>

      {!inView.home && !inView.booking && (
        <div className="action-bar">
          <a className="button primary" href="#booking">
            Request a quote
          </a>
          <a
            className="button outline"
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp
          </a>
        </div>
      )}

      <a
        className="whatsapp-float"
        href={WHATSAPP_URL}
        target="_blank"
        rel="noreferrer"
      >
        WhatsApp
      </a>
    </div>
  );
}

export default App;
