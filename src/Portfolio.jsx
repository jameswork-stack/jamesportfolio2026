import { listValue, rows, textValue } from "./profileData";
import profileImage from "./assets/profile.webp";
import Clients from "./Clients";
import { useEffect, useState, useRef } from "react";
import DataSecurity from "./DataSecurity";
import DevelopmentProcess from "./DevelopmentProcess";
import Contact from "./Contact";
import ChatWidget from "./ChatWidget";
import ScrollToTop from "./ScrollToTop";
import PosDemo from "./PosDemo";
import InventoryDemo from "./InventoryDemo";
import BusinessDashboardDemo from "./BusinessDashboardDemo";

import {
  ShoppingCart,
  Package,
  LayoutDashboard,
  CalendarDays,
  Clock,
  Network,
  Code,
  Menu,
  X,
  House,
  Layers,
  FolderCode,
  Users,
  ShieldCheck,
  Workflow,
  UserRound,
  MessageSquare,
  CircleHelp,
  Mail,
} from "lucide-react";

function CountUp({
  value,
  duration = 2000,
  delay = 300
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let animationFrame;
    let startTime = null;

    // Reset the counter
    setCount(0);

    const animate = (currentTime) => {
      if (startTime === null) {
        startTime = currentTime;
      }

      const elapsed = currentTime - startTime;

      const progress = Math.min(
        elapsed / duration,
        1
      );

      const currentCount = Math.floor(
        progress * value
      );

      setCount(currentCount);

      if (progress < 1) {
        animationFrame =
          requestAnimationFrame(animate);
      } else {
        setCount(value);
      }
    };

    // Start animation after a short delay
    const timer = setTimeout(() => {
      animationFrame =
        requestAnimationFrame(animate);
    }, delay);

    // Clean up animation
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(animationFrame);
    };

  }, [value, duration, delay]);

  return (
    <strong className="animated-counter">
      {String(count).padStart(2, "0")}
    </strong>
  );
}

function Portrait() {
  return (
    <img
      className="portrait"
      src={profileImage}
      alt="James Francis Rodriguez"
    />
  );
}

// Pick colors by service meaning, rather than the order of Firestore entries.
function serviceIconTone(service) {
  const title = String(service).toLowerCase();

  if (/security|privacy|backup|firewall/.test(title)) return "green";
  if (/database|firestore|firebase|backend|integration|api|cloud/.test(title)) return "violet";
  if (/point of sale|\bpos\b|sales|payment|e-commerce|ecommerce/.test(title)) return "green";
  if (/inventory|stock|retail/.test(title)) return "amber";
  if (/booking|reservation|schedule/.test(title)) return "violet";
  if (/attendance|timekeep|time keep/.test(title)) return "orange";
  if (/network|membership|referral/.test(title)) return "pink";
  if (/maintenance|support|repair|update/.test(title)) return "amber";
  if (/ui\s*\/?\s*ux|design/.test(title)) return "pink";
  if (/mobile|android|ios|cross.platform/.test(title)) return "violet";
  if (/desktop|offline|windows/.test(title)) return "blue";
  if (/business|dashboard|management|analytics|report/.test(title)) return "green";
  if (/web|website|application|software|development/.test(title)) return "cyan";

  return "slate";
}

function ProjectIcon({ title }) {
  const projectIcons = {
    "Point of Sale System": [ShoppingCart, "green"],
    "Inventory Management System": [Package, "amber"],
    "Inventory Management": [Package, "amber"],
    "Business Dashboard": [LayoutDashboard, "cyan"],
    "Booking Management System": [CalendarDays, "violet"],
    "Timekeeping System": [Clock, "orange"],
    "Networking & Membership System": [Network, "pink"],
  };

  const normalizedTitle = String(title).trim().toLowerCase();
  const match = Object.entries(projectIcons).find(
    ([name]) => name.toLowerCase() === normalizedTitle
  );
  const [Icon, tone] = match?.[1] || [Code, serviceIconTone(title)];

  return (
    <div className="project-icon-container" data-icon-tone={tone}>
      <Icon size={42} strokeWidth={1.5} />
    </div>
  );
}

// One duration controls both the transition and the CSS progress animation.
const PROJECT_DEMO_DELAY_MS = 2000;

function getProjectDemo(title) {
  const normalized = String(title).trim();
  if (/^(point of sale( system)?|pos( system)?)$/i.test(normalized)) return "pos";
  if (/^inventory manage(?:ment)?(?: system)?$/i.test(normalized)) return "inventory";
  if (/^business dashboard(?: system)?$/i.test(normalized)) return "dashboard";
  return null;
}

function ProjectDemoLoading({ kind, setDemoState, onCancel }) {
  const Icon = kind === "dashboard" ? LayoutDashboard : kind === "inventory" ? Package : ShoppingCart;
  const title = kind === "dashboard" ? "Opening Business Dashboard" : kind === "inventory" ? "Opening Inventory Demo" : "Opening POS Demo";
  const loaderRef = useRef(null);

  useEffect(() => {
    const dialog = loaderRef.current;
    if (dialog && !dialog.open) dialog.showModal();

    const timer = setTimeout(() => {
      // Release the native modal before mounting the POS modal.
      if (dialog?.open) dialog.close();
      setDemoState((state) => state.kind === kind && state.phase === "loading" ? { kind, phase: "open" } : state);
    }, PROJECT_DEMO_DELAY_MS);

    return () => {
      clearTimeout(timer);
      if (dialog?.open) dialog.close();
    };
  }, [kind, setDemoState]);

  return (
    <dialog
      ref={loaderRef}
      className="pos-demo-loader"
      style={{ "--pos-demo-loader-duration": `${PROJECT_DEMO_DELAY_MS}ms` }}
      aria-labelledby="pos-demo-loader-title"
      onCancel={(event) => {
        event.preventDefault();
        if (loaderRef.current?.open) loaderRef.current.close();
        onCancel();
      }}
    >
      <div className="pos-demo-loader-content" role="status" aria-live="polite">
        <div className="pos-demo-loader-visual" aria-hidden="true">
          <div className="pos-demo-loader-ring" />
          <Icon size={28} strokeWidth={1.7} />
        </div>
        <h2 id="pos-demo-loader-title">{title}</h2>
        <p>Please wait a moment...</p>
        <div className="pos-demo-loader-progress" aria-hidden="true">
          <span />
        </div>
      </div>
    </dialog>
  );
}

export default function Portfolio({
  profile,
  demo,
  loading,
  unavailable
}) {
  const [showAllProjects, setShowAllProjects] =
  useState(false);
  // One active project demo at a time; share the existing opening animation.
  const [demoState, setDemoState] = useState({ kind: null, phase: "closed" });
  const demoTriggerRef = useRef(null);

  useEffect(() => {
    if (loading || unavailable) {
      setDemoState({ kind: null, phase: "closed" });
    }
  }, [loading, unavailable]);

  function openProjectDemo(kind, event) {
    if (loading || unavailable || demoState.phase !== "closed") return;
    demoTriggerRef.current = event.currentTarget;
    setDemoState({ kind, phase: "loading" });
  }

  function closeProjectDemo() {
    setDemoState({ kind: null, phase: "closed" });
    requestAnimationFrame(() => demoTriggerRef.current?.focus({ preventScroll: true }));
  }
  const name = textValue(profile.developerName, "Developer");
  const brand = textValue(profile.businessName, "Freelance Studio");
  const services = listValue(profile.services);
  const technologies = listValue(profile.technologies);
  const projects = rows(profile.projects);
  const testimonials = rows(profile.testimonials);
  const faqs = rows(profile.faqs);
  const email = textValue(profile.email);

  const [mobileMenuOpen, setMobileMenuOpen] =
  useState(false);

const mobileMenuRef = useRef(null);

  const emailLink = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "mailto:" + encodeURIComponent(email).replace(/%40/g, "@") : "";
  const sections = [
  ["Services", services.length, "services"],
  ["Clients", true, "clients"],
  ["Projects", projects.length, "projects"],
  ["Security", true, "security"],
  ["Process", true, "process"],
  ["About", true, "about"],
  ["Testimonials", testimonials.length, "testimonials"],
  ["FAQ", faqs.length, "faq"],
  ["Contact", true, "contact"]
];

const navigationIcons = {
  home: House,
  services: Layers,
  projects: FolderCode,
  clients: Users,
  security: ShieldCheck,
  process: Workflow,
  about: UserRound,
  testimonials: MessageSquare,
  faq: CircleHelp,
  contact: Mail,
};

// Open mobile sidebar
const openMobileMenu = () => {
  if (
    mobileMenuRef.current &&
    !mobileMenuRef.current.open
  ) {
    mobileMenuRef.current.showModal();
    setMobileMenuOpen(true);
  }
};

// Close mobile sidebar
const closeMobileMenu = () => {
  if (mobileMenuRef.current?.open) {
    mobileMenuRef.current.close();
  }

  setMobileMenuOpen(false);
};

// Automatically close when switching to desktop size
useEffect(() => {
  const handleResize = () => {
    if (window.innerWidth > 1024) {
      mobileMenuRef.current?.close();
      setMobileMenuOpen(false);
    }
  };

  window.addEventListener("resize", handleResize);

  return () => {
    window.removeEventListener("resize", handleResize);
  };
}, []);

  return <div className="portfolio">
    {/* Website Header */}
<header className="topbar">

  {/* Business Name */}
  <a className="brand" href="#home">

    <span className="brand-symbol">
      {"{ }"}
    </span>

    <span>{brand}</span>

  </a>

  {!unavailable && !loading && (
    <>

      {/* Desktop Navigation */}
      <nav
        className="desktop-navigation"
        aria-label="Portfolio navigation"
      >

        {sections
          .filter(([, show]) => show)
          .map(([label, , id]) => (

            <a
              key={id}
              href={"#" + id}
            >
              {label}
            </a>

          ))}

      </nav>

      {/* Mobile Hamburger Button */}
      <button
        type="button"
        className="mobile-menu-button"
        onClick={openMobileMenu}
        aria-label="Open navigation menu"
        aria-expanded={mobileMenuOpen}
        aria-controls="mobile-sidebar"
      >

        <Menu size={25} />

      </button>

    </>
  )}

</header>

{/* Mobile Sidebar */}
<dialog
  id="mobile-sidebar"
  className="mobile-sidebar"
  ref={mobileMenuRef}
  onClose={() => setMobileMenuOpen(false)}
  aria-labelledby="mobile-sidebar-title"
  onClick={(e) => {

    // Close when clicking outside the sidebar
    if (e.target === e.currentTarget) {

      const rect =
        e.currentTarget.getBoundingClientRect();

      const outside =
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom;

      if (outside) {
        closeMobileMenu();
      }

    }

  }}
>

  {/* Sidebar Header */}
  <div className="mobile-sidebar-header">

    <div className="mobile-profile">

      <img
        src={profileImage}
        alt="James Francis Rodriguez"
        className="mobile-profile-image"
      />

      <div>

        <h3 id="mobile-sidebar-title">
          {name}
        </h3>

        <p>Software Developer</p>

      </div>

    </div>

    <button
      type="button"
      className="mobile-sidebar-close"
      onClick={closeMobileMenu}
      aria-label="Close navigation menu"
    >

      <X size={23} />

    </button>

  </div>

  {/* Sidebar Navigation */}
  <nav
    className="mobile-navigation"
    aria-label="Mobile navigation"
  >

    <a
      href="#home"
      onClick={closeMobileMenu}
    >

      <House size={19} />

      <span>Home</span>

    </a>

    {sections
      .filter(([, show]) => show)
      .map(([label, , id]) => {

        const Icon =
          navigationIcons[id] || Code;

        return (

          <a
            key={id}
            href={"#" + id}
            onClick={closeMobileMenu}
          >

            <Icon size={19} />

            <span>{label}</span>

          </a>

        );

      })}

  </nav>

  {/* Sidebar Footer */}
  <div className="mobile-sidebar-footer">

    <a
      href="#contact"
      className="primary"
      onClick={closeMobileMenu}
    >

      <Mail size={17} />

      Let's Connect

    </a>

    <p>
      © {new Date().getFullYear()} {brand}
    </p>

  </div>

</dialog>
    {loading ? <main className="portfolio-message"><h1>Loading portfolio…</h1></main> : unavailable ? <main className="portfolio-message"><h1>Portfolio unavailable</h1><p>This portfolio has not been published or could not be loaded.</p></main> : <main id="home" className="portfolio-main">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span />{textValue(profile.profession, "Software Developer")}</div>
          <p className="hero-intro">Hello, I'm {name}.</p>
          <h1>{textValue(profile.headline) || textValue(profile.specialization) || "Software built for your business."}</h1>
          <p className="hero-description">{textValue(profile.mission) || textValue(profile.specialization)}</p>
          <div className="hero-actions">
            <a className="primary" href="#contact">Let's connect <span>↗</span></a>
            {projects.length > 0 && <a className="outline" href="#projects">Explore my work</a>}
          </div>
          {technologies.length > 0 && (
  <div className="hero-stack">

    <div className="hero-stack-track">

      {[0, 1].map((group) => (
        <div
          className="hero-stack-group"
          key={group}
          aria-hidden={group === 1 ? true : undefined}
        >
          {technologies.map((item, i) => (
            <span key={`${group}-${i}`}>
              {item}
            </span>
          ))}
        </div>
      ))}

    </div>

  </div>
)}
        </div>
        <div className="hero-art">

  <div className="art-ring ring-one" />
  <div className="art-ring ring-two" />

  <Portrait />

  <div className="art-stat one">
   <CountUp
  value={services.length}
  duration={700}
  delay={0}
/>

    <span>Services</span>
  </div>

  <div className="art-stat two">
    <CountUp
  value={technologies.length}
  duration={900}
  delay={0}
/>

    <span>Technologies</span>
  </div>

</div>
      </section>
      {services.length > 0 && <section id="services" className="section">
        <div className="section-heading"><div><p className="eyebrow">WHAT I DO</p><h2>Solutions for your business</h2></div><p className="muted">Development services tailored to your needs.</p></div>
        <div className="service-grid">{services.map((service,i) => <article className="service-card" key={i}><div className="service-icon" data-icon-tone={serviceIconTone(service)} aria-hidden="true">{["</>","▤","▱","⌘","↻"][i%5]}</div><h3>{service}</h3></article>)}</div>
      </section>}

      {/* Client Portfolio */}
      <Clients />

      {projects.length > 0 && (
  <section id="projects" className="section">

    {/* Section Heading */}
    <div className="section-heading">
      <div>
        <p className="eyebrow">
          SOFTWARE PORTFOLIO
        </p>

        <h2>Project Highlights</h2>
      </div>
    </div>

    {/* Project Cards */}
    <div className="project-grid">

      {(showAllProjects
        ? projects
        : projects.slice(0, 3)
      ).map(([title, detail], i) => {
        const demoKind = getProjectDemo(title);
        const opening = demoState.kind === demoKind && demoState.phase === "loading";

        return (
        <article
          className="project-card"
          key={i}
        >

          <div
  className="project-visual"
  aria-hidden="true"
>
  <ProjectIcon title={title} />
</div>

          <div className="project-copy">
            <h3>{title}</h3>
            <p>{detail}</p>

            {demoKind ? (
              <button
                type="button"
                className="portfolio-demo-link"
                aria-haspopup="dialog"
                aria-busy={opening}
                disabled={demoState.phase !== "closed"}
                onClick={(event) => openProjectDemo(demoKind, event)}
              >
                {opening ? "Opening Demo..." : <>Try Demo <span aria-hidden="true">↗</span></>}
              </button>
            ) : (
              <button type="button" className="portfolio-demo-link" disabled>
                Demo coming soon
              </button>
            )}
          </div>

        </article>
        );
      })}

    </div>

    {/* View More / View Less Button */}
    {projects.length > 3 && (
      <div className="projects-view-more">

        <button
          type="button"
          className="view-more-button"
          aria-expanded={showAllProjects}
          onClick={() =>
            setShowAllProjects((prev) => !prev)
          }
        >
          {showAllProjects
            ? "View Less"
            : "View More Projects"}

          <span>
            {showAllProjects ? "↑" : "↓"}
          </span>

        </button>

      </div>
    )}

  </section>
)}


      <DataSecurity />
      <DevelopmentProcess />
      <section id="about" className="section about-grid">
        <div className="about-card"><p className="eyebrow">ABOUT</p><h2>Meet your developer.</h2><p>{textValue(profile.about) || textValue(profile.mission) || textValue(profile.profession)}</p>{profile.location && <p className="muted">{textValue(profile.location)}</p>}</div>
        {technologies.length > 0 && <div className="about-card"><p className="eyebrow">TECHNOLOGY</p><h2>My toolkit.</h2><div className="tech-grid">{technologies.map((tech,i) => <span key={i}>{tech}</span>)}</div></div>}
      </section>
      {testimonials.length > 0 && <section id="testimonials" className="section"><div className="section-heading"><div><p className="eyebrow">CLIENT FEEDBACK</p><h2>Testimonials</h2></div></div><div className="testimonial-grid">{testimonials.map(([author,quote],i) => <blockquote className="testimonial" key={i}><p>“{quote}”</p><footer>{author}</footer></blockquote>)}</div></section>}
      {faqs.length > 0 && <section id="faq" className="section faq-section"><div className="section-heading"><div><p className="eyebrow">FAQ</p><h2>Frequently asked questions</h2></div></div>{faqs.map(([question,answer],i) => <details key={i}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</section>}
      <Contact email={email} />
    </main>}

    <footer className="site-footer">

  <span>
    © {new Date().getFullYear()} {brand}
  </span>

  <a href="#home">Back to top ↑</a>

</footer>

{!loading && !unavailable && (
  <>
    <ScrollToTop />
    <ChatWidget />
    {demoState.phase === "loading" ? (
      <ProjectDemoLoading
        kind={demoState.kind}
        setDemoState={setDemoState}
        onCancel={closeProjectDemo}
      />
    ) : demoState.phase === "open" ? (
      demoState.kind === "dashboard"
        ? <BusinessDashboardDemo onClose={closeProjectDemo} />
        : demoState.kind === "inventory"
          ? <InventoryDemo onClose={closeProjectDemo} />
          : <PosDemo onClose={closeProjectDemo} />
    ) : null}
  </>
)}
  </div>;
}
