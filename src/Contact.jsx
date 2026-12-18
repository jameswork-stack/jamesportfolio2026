import { useState } from "react";
import {
  Mail,
  CalendarDays,
  ShieldCheck,
  Send,
  CheckCircle,
  AlertCircle,
  LockKeyhole,
} from "lucide-react";

import {
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "./firebase";

export default function Contact({ email }) {

  const [formData, setFormData] = useState({
    email: "",
    phoneNumber: "",
    message: "",
    privacyAgreed: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [showPrivacy, setShowPrivacy] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setSuccess("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    setSuccess("");
    setError("");

    const clientEmail = formData.email.trim();
    const phoneNumber = formData.phoneNumber.trim();
    const message = formData.message.trim();

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    // Validate optional contact number
    if (
      phoneNumber &&
      !/^[+0-9() .-]{7,30}$/.test(phoneNumber)
    ) {
      setError("Please enter a valid contact number.");
      return;
    }

    // Validate project description
    if (message.length < 10 || message.length > 2000) {
      setError(
        "Please describe your project using 10–2000 characters."
      );
      return;
    }

    // Require privacy agreement
    if (!formData.privacyAgreed) {
      setError(
        "Please read and accept the privacy notice before submitting."
      );
      return;
    }

    if (!db) {
      setError("The inquiry service is currently unavailable.");
      return;
    }

    setSubmitting(true);

    try {

      await addDoc(collection(db, "clientInquiries"), {
        email: clientEmail,
        phoneNumber: phoneNumber,
        message: message,

        privacyAgreed: true,
        privacyPolicyVersion: "1.0",

        status: "pending",
        createdAt: serverTimestamp(),
      });

      setSuccess(
        "Thank you! Your inquiry has been submitted successfully. I will contact you to discuss your project."
      );

      // Clear the form
      setFormData({
        email: "",
        phoneNumber: "",
        message: "",
        privacyAgreed: false,
      });

    } catch (err) {

      console.error("Inquiry submission failed:", err.code);

      setError(
        "Unable to submit your inquiry. Please check your internet connection and try again."
      );

    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="section contact-section"
    >

      <div className="contact-grid">

        {/* Contact Information */}
        <div className="contact-information">

          <p className="eyebrow">
            LET'S WORK TOGETHER
          </p>

          <h2>Have a project in mind?</h2>

          <p className="contact-description">
            Tell me about your business requirements,
            and let's find the right software solution
            to simplify your operations and help
            your business grow.
          </p>

          <div className="contact-feature">

            <div className="contact-icon">
              <Mail size={22} />
            </div>

            <div>
              <h4>Email Communication</h4>

              <p>
                Discuss your software requirements
                and project inquiries.
              </p>

              {email && (
                <a href={`mailto:${email}`}>
                  {email}
                </a>
              )}
            </div>

          </div>

          <div className="contact-feature">

            <div className="contact-icon">
              <CalendarDays size={22} />
            </div>

            <div>
              <h4>Client Consultation</h4>

              <p>
                Schedule an online consultation or
                face-to-face meeting.
              </p>
            </div>

          </div>

          <div className="contact-feature">

            <div className="contact-icon">
              <ShieldCheck size={22} />
            </div>

            <div>
              <h4>Privacy & Confidentiality</h4>

              <p>
                Your inquiries are treated as private
                business communications.
              </p>
            </div>

          </div>

        </div>

        {/* Contact Form */}
        <form
          className="contact-form"
          onSubmit={handleSubmit}
        >

          <h3>Send an Inquiry</h3>

          <p className="contact-form-description">
            Complete the form below to get started.
          </p>

          {/* Email */}
          <div className="contact-field">

            <label htmlFor="contact-email">
              Email Address *
            </label>

            <input
              id="contact-email"
              type="email"
              name="email"
              placeholder="example@email.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              maxLength={254}
              required
              disabled={submitting}
            />

          </div>

          {/* Phone Number */}
          <div className="contact-field">

            <label htmlFor="contact-phone">
              Phone Number (Optional)
            </label>

            <input
              id="contact-phone"
              type="tel"
              name="phoneNumber"
              placeholder="+63 9XX XXX XXXX"
              value={formData.phoneNumber}
              onChange={handleChange}
              autoComplete="tel"
              maxLength={30}
              disabled={submitting}
            />

          </div>

          {/* Project Description */}
          <div className="contact-field">

            <label htmlFor="contact-message">
              How Can I Help You? *
            </label>

            <textarea
              id="contact-message"
              name="message"
              placeholder="Describe your business, project requirements, or the software system you want to develop..."
              value={formData.message}
              onChange={handleChange}
              rows={6}
              minLength={10}
              maxLength={2000}
              required
              disabled={submitting}
            />

            <small className="character-count">
              {formData.message.length}/2000
            </small>

          </div>

          {/* Data Privacy Notice */}
          {/* Collapsible Data Privacy Notice */}
<div className="privacy-notice">

  <div className="privacy-heading">
    <LockKeyhole size={19} />

    <h4>Data Privacy Notice</h4>
  </div>

  {/* Short Privacy Summary */}
  <p>
    Your contact information is collected to respond
    to your inquiry and discuss your proposed software
    project. Your submission is not publicly accessible.
  </p>

  {/* Complete Privacy Information */}
  {showPrivacy && (
    <div
      id="full-privacy-notice"
      className="privacy-full-content"
    >

      <p>
        Your email address, optional phone number,
        and project description will be collected
        by James Francis Rodriguez for the purpose
        of responding to your inquiry, scheduling
        consultations, and discussing your proposed
        software project.
      </p>

      <p>
        Your submission is stored using Firebase
        Cloud Firestore and is not made publicly
        accessible through this website.
      </p>

      <p>
        Information will be retained only as needed
        to handle your inquiry and related business
        requirements.
      </p>

      <p>
        You may contact me to request access,
        correction, or deletion of your personal
        information.
      </p>

      {email && (
        <p>
          Privacy contact:{" "}
          <a href={`mailto:${email}`}>
            {email}
          </a>
        </p>
      )}

      <p>
        Please do not include passwords, banking
        credentials, or sensitive customer records
        in your message.
      </p>

    </div>
  )}

  {/* Read More Button */}
  <button
    type="button"
    className="privacy-read-more"
    aria-expanded={showPrivacy}
    aria-controls={
      showPrivacy ? "full-privacy-notice" : undefined
    }
    onClick={() => setShowPrivacy((prev) => !prev)}
  >
    {showPrivacy
      ? "Read Less"
      : "Read Full Privacy Notice"}

    <span>
      {showPrivacy ? "⌃" : "⌄"}
    </span>
  </button>

</div>

          {/* Privacy Consent */}
          <label className="privacy-checkbox">

            <input
              type="checkbox"
              name="privacyAgreed"
              checked={formData.privacyAgreed}
              onChange={handleChange}
              required
              disabled={submitting}
            />

            <span>
              I have read and understood the Data Privacy
              Notice and consent to the processing of my
              information for the purpose of this inquiry.
            </span>

          </label>

          {/* Success Message */}
          {success && (
            <div className="contact-success" role="status">
              <CheckCircle size={20} />
              <span>{success}</span>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="contact-error" role="alert">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="contact-submit"
            disabled={
              submitting || !formData.privacyAgreed
            }
          >

            <Send size={18} />

            {submitting
              ? "Submitting Inquiry..."
              : "Send Inquiry"}

          </button>

          <div className="contact-security-label">
            <ShieldCheck size={15} />
            Private inquiry submission
          </div>

        </form>

      </div>

    </section>
  );
}