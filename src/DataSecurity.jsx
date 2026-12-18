import {
  DatabaseBackup,
  HardDrive,
  WifiOff,
  Download,
  ShieldCheck,
  LockKeyhole,
  Activity,
  Headset,
} from "lucide-react";

export default function DataSecurity() {

  const securityFeatures = [
    {
      id: 1,
      icon: DatabaseBackup,
      title: "Daily Data Backup",
      description:
        "Scheduled daily backups help protect important business records from unexpected data loss and system failures.",
    },
    {
      id: 2,
      icon: HardDrive,
      title: "Local Data Storage",
      description:
        "Store supported business records directly on your own computer or designated local storage device for greater control over your data.",
    },
    {
      id: 3,
      icon: WifiOff,
      title: "Offline System Support",
      description:
        "Continue supported business operations and access locally available records during internet interruptions.",
    },
    {
      id: 4,
      icon: Download,
      title: "Manual Backup & Recovery",
      description:
        "Generate additional manual backups and maintain separate copies of your business information for supported data recovery.",
    },
    {
      id: 5,
      icon: ShieldCheck,
      title: "Backend Security & Firewall",
      description:
        "Implement backend access controls, database security rules, authentication, and firewall configuration where applicable.",
    },
    {
      id: 6,
      icon: LockKeyhole,
      title: "Private Data Sharing",
      description:
        "Control who can access business information through account permissions, role-based access, and restricted data sharing.",
    },
    {
      id: 7,
      icon: Activity,
      title: "Daily System Monitoring",
      description:
        "Perform daily monitoring of system availability and operations to help identify potential technical issues.",
    },
    {
      id: 8,
      icon: Headset,
      title: "Technical Support",
      description:
        "Provide ongoing technical assistance, troubleshooting, system maintenance, bug fixes, and software improvements.",
    },
  ];

  return (
    <section
      id="security"
      className="section security-section"
    >

      {/* Section Heading */}
      <div className="security-heading">

        <p className="eyebrow">
          DATA SECURITY & RELIABILITY
        </p>

        <h2>
          Your Business Data. Protected.
        </h2>

        <p>
          Helping businesses protect their valuable
          information through reliable backups,
          controlled access, local storage, and
          ongoing technical support.
        </p>

      </div>

      {/* Security Feature Cards */}
      <div className="security-grid">

        {securityFeatures.map((feature) => {
          const Icon = feature.icon;

          return (
            <article
              className="security-card"
              key={feature.id}
            >

              <div className="security-icon">
                <Icon
                  size={26}
                  strokeWidth={1.8}
                />
              </div>

              <h3>{feature.title}</h3>

              <p>{feature.description}</p>

            </article>
          );
        })}

      </div>

    </section>
  );
}