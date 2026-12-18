import planningImage from "./assets/process/planning.webp";
import developmentImage from "./assets/process/development.webp";
import turnoverImage from "./assets/process/turnover.webp";

export default function DevelopmentProcess() {

  const phases = [
    {
      id: 1,
      phase: "Phase 01",
      title: "Discovery & Planning",
      image: planningImage,

      steps: [
        {
          number: "01",
          title: "Initial Inquiry",
          description:
            "Send a message to discuss your business needs, existing challenges, and the type of software solution you require.",
        },
        {
          number: "02",
          title: "Client Consultation",
          description:
            "Schedule a face-to-face meeting or online consultation to understand your business operations, requirements, and project objectives.",
        },
        {
          number: "03",
          title: "System Planning & Design",
          description:
            "Prepare the proposed system workflow, features, database structure, and user interface design based on your business requirements.",
        },
      ],
    },

    {
      id: 2,
      phase: "Phase 02",
      title: "Agreement & Development",
      image: developmentImage,

      steps: [
        {
          number: "04",
          title: "Proposal & System Presentation",
          description:
            "Present the proposed system design, project scope, features, development timeline, pricing, and expected deliverables for your review and approval.",
        },
        {
          number: "05",
          title: "Contract & Down Payment",
          description:
            "Finalize the service agreement, confirm project responsibilities, and process the agreed down payment before development begins.",
        },
        {
          number: "06",
          title: "Software Development",
          description:
            "Develop the approved system, integrate the database, implement business requirements, and provide progress updates throughout the development process.",
        },
      ],
    },

    {
      id: 3,
      phase: "Phase 03",
      title: "Delivery & Turnover",
      image: turnoverImage,

      steps: [
        {
          number: "07",
          title: "Testing & Client Approval",
          description:
            "Conduct functionality testing, quality assurance, bug fixing, and user acceptance testing to ensure the system meets the agreed requirements.",
        },
        {
          number: "08",
          title: "System Turnover & Training",
          description:
            "Deploy the completed system, configure the required devices, provide system documentation, and train authorized users on proper system operation.",
        },
        {
          number: "09",
          title: "Final Payment & Completion",
          description:
            "Complete the remaining payment according to the service agreement and officially close the development project. Ongoing maintenance and technical support follow the agreed service terms.",
        },
      ],
    },
  ];

  return (
    <section
      id="process"
      className="section process-section"
    >

      {/* Section Heading */}
      <div className="process-heading">

        <p className="eyebrow">
          HOW IT WORKS
        </p>

        <h2>
          From Your Idea to a Working System
        </h2>

        <p>
          A transparent and structured development
          process designed to turn your business
          requirements into reliable software solutions.
        </p>

      </div>

      {/* Development Phases */}
      <div className="process-container">

        {phases.map((phase) => (
          <article
            key={phase.id}
            className="process-card"
          >

            {/* Phase Image */}
            <div className="process-image">

              <img
                src={phase.image}
                alt={phase.title}
                loading="lazy"
              />

            </div>

            {/* Phase Information */}
            <div className="process-content">

              <span className="process-phase">
                {phase.phase}
              </span>

              <h3>{phase.title}</h3>

              <div className="process-steps">

                {phase.steps.map((step) => (
                  <div
                    className="process-step"
                    key={step.number}
                  >

                    <div className="process-number">
                      {step.number}
                    </div>

                    <div className="process-details">

                      <h4>{step.title}</h4>

                      <p>{step.description}</p>

                    </div>

                  </div>
                ))}

              </div>

            </div>

          </article>
        ))}

      </div>

      {/* Contact CTA */}
      <div className="process-cta">

        <div>
          <h3>
            Ready to digitalize your business?
          </h3>

          <p>
            Let's discuss your requirements and
            find the right software solution for
            your business.
          </p>
        </div>

        <a href="#contact" className="primary">
          Start a Conversation ↗
        </a>

      </div>

    </section>
  );
}