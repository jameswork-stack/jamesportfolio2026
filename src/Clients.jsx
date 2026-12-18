import sureshotsCoffee from "./assets/clients/sureshots-coffee.webp";
import sureshotsRange from "./assets/clients/sureshots-range.webp";
import handHygiene from "./assets/clients/hand-hygiene.webp";
import diagnosticToledo from "./assets/clients/diagnostic-toledo.webp";
import chillRestopos from "./assets/clients/chill-restopos.webp";
import north8cebu from "./assets/clients/north8cebu.webp";
import lynlou from "./assets/clients/lynlou.webp";
import gaholicLoan from "./assets/clients/gaholic-loan.webp";
import toledoBoyPaint from "./assets/clients/toledo-boy-paint.webp";

export default function Clients() {
  const clients = [
    {
      id: 1,
      name: "Sureshots Cofee",
      industry: "Coffee Shop",
      logo: sureshotsCoffee,
    },
    {
      id: 2,
      name: "Sureshots Range",
      industry: "Business Management",
      logo: sureshotsRange,
    },
    {
      id: 3,
      name: "Hand Hygiene Compliance",
      industry: "Healthcare Compliance",
      logo: handHygiene,
    },
    {
      id: 4,
      name: "Diagnostic Toledo Doctors",
      industry: "Healthcare",
      logo: diagnosticToledo,
    },
    {
      id: 5,
      name: "Chill Restopos",
      industry: "Restaurant",
      logo: chillRestopos,
    },
    {
      id: 6,
      name: "North8Cebu",
      industry: "Business Solutions",
      logo: north8cebu,
    },
    {
      id: 7,
      name: "Lynlou Skin Essential",
      industry: "Skincare",
      logo: lynlou,
    },
    {
      id: 8,
      name: "Gaholic Loan",
      industry: "Lending",
      logo: gaholicLoan,
    },
    {
      id: 9,
      name: "Toledo Boy Paint",
      industry: "Retail",
      logo: toledoBoyPaint,
    },
  ];

  return (
    <section id="clients" className="section clients-section">

      <div className="clients-heading">
        <p className="eyebrow">
          CLIENT PORTFOLIO
        </p>

        <h2>Trusted by Local Businesses</h2>

        <p>
          Delivering customized software solutions
          for businesses across Cebu.
        </p>
      </div>

      <div className="clients-summary">
        <h3>{clients.length}</h3>
        <h4>Systems Developed</h4>
        <p>Across multiple business industries</p>
      </div>

      {/* Infinite Client Slideshow */}

<div className="clients-slider">
  <div className="clients-slider-track">
    {[0, 1].map((group) => (
      <div
        className="clients-slider-group"
        key={group}
        aria-hidden={group === 1 ? true : undefined}
      >
        {clients.map((client) => (
          <article
            className="client-card"
            key={`${group}-${client.id}`}
          >
            {/* Business Logo */}
            <div className="client-logo-container">
              <img
                src={client.logo}
                alt={`${client.name} logo`}
                className="client-logo-img"
                draggable={false}
              />
            </div>

            {/* Business Information */}
            <h3>{client.name}</h3>

            <p>{client.industry}</p>
          </article>
        ))}
      </div>
    ))}
  </div>
</div>

    </section>
  );
}