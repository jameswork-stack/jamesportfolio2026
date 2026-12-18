export const toList = (value) =>
  value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

export const textValue = (value, fallback = "") =>
  typeof value === "string" ? value : fallback;

export const listValue = (value) =>
  Array.isArray(value)
    ? value.filter(
        (item) => typeof item === "string" && item.trim()
      )
    : [];

export const rows = (value) =>
  toList(textValue(value))
    .map((line) => {
      const separator = line.indexOf("|");

      return separator < 0
        ? [line, ""]
        : [
            line.slice(0, separator).trim(),
            line.slice(separator + 1).trim(),
          ];
    })
    .filter(([name, detail]) => name && detail);

export const demoProfile = {
  businessName: "James Francis Rodriguez",
  developerName: "James Francis Rodriguez",
  profession: "Freelance Software Developer",

  headline: "Building Digital Solutions for Businesses.",

  specialization:
    "Custom Software Development and Business Management Systems",

  mission:
    "I develop reliable, efficient, and user-friendly software solutions that help businesses simplify their operations and improve productivity.",

  about:
  "I am James Francis Rodriguez, a freelance software developer based in Cebu, Philippines. I specialize in developing customized web applications, desktop applications, and business management systems. I have developed nine software systems for local businesses across various industries. My goal is to help businesses improve their productivity, simplify daily operations, and transition from manual processes to efficient digital solutions.",

  email: "",

  services: [
    "Web Application Development",
    "Custom Software Development",
    "Point of Sale Systems",
    "Inventory Management Systems",
    "Desktop Application Development",
    "Database Integration",
    "Software Maintenance"
  ],

  technologies: [
    "React.js",
    "Vite",
    "JavaScript",
    "Firebase",
    "Firestore",
    "Python",
    "Django",
    "Electron",
    "C# .NET"
  ],

  projects:
  "Point of Sale System | A comprehensive sales management solution designed to streamline transactions, payment processing, receipt generation, and sales monitoring.\n" +

  "Inventory Management System | Monitor stock levels, manage product inventory, track stock movements, and generate inventory reports.\n" +

  "Business Dashboard | A centralized dashboard designed to provide business insights through sales analytics, performance monitoring, and operational reports.\n" +

  "Booking Management System | A scheduling and reservation management solution that simplifies customer bookings, service availability, reservations, and transaction monitoring.\n" +

  "Timekeeping System | An employee attendance management solution for recording time-in and time-out, monitoring working hours, tracking attendance, and generating reports.\n" +

  "Networking & Membership System | A centralized platform for managing member accounts, referrals, team structures, membership rankings, rewards, and sales performance.",

  testimonials: "",

  faqs:
    "What types of software do you develop? | I develop custom web applications, desktop applications, and business management systems.\n" +
    "How does a project begin? | We start with a consultation and requirements gathering.\n" +
    "Do you provide maintenance? | Yes, maintenance can be arranged depending on the project agreement.",
};