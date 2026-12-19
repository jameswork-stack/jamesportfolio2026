import { useEffect, useRef, useState } from "react";
import {
  MessageCircle,
  X,
  Send,
  ChevronRight,
  ExternalLink,
} from "lucide-react";

import profileImage from "./assets/profile.webp";

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  const timerRef = useRef(null);
  const replyTimerRef = useRef(null);
  const messagesRef = useRef(null);

  const facebookLink =
    "https://www.facebook.com/jarancisf.rodriguez/";

  const questions = [
    {
      id: 1,
      question: "How does it work?",
      answer:
        "Discovery & Planning — We discuss your requirements and prepare the system design.\n\n" +
        "Agreement & Development — We finalize the proposal, contract, and down payment before development.\n\n" +
        "Delivery & Turnover — We test, deploy, provide training, and complete the final payment.",
    },
    {
      id: 2,
      question: "How much does it cost?",
      answer:
        "The project cost depends on the type of system, features, and pages you need. I offer affordable, one-time development payments with lifetime support based on the agreed support coverage.",
    },
    {
      id: 3,
      question: "Where are you located?",
      answer:
        "I am a home-based freelance software developer located in Toledo City, Cebu. I am willing to meet clients within Cebu when needed, and I offer free online consultations.",
    },
    {
      id: 4,
      question: "Talk to a live developer?",
      answer:
        "Of course! You can message me directly on Facebook to discuss your project.",
      link: facebookLink,
    },
  ];

  // Automatically open the chat.
  useEffect(() => {
    timerRef.current = setTimeout(() => {
      setIsOpen(true);
    }, 2000);

    return () => {
      clearTimeout(timerRef.current);
      clearTimeout(replyTimerRef.current);
      timerRef.current = null;
      replyTimerRef.current = null;
    };
  }, []);

  // Scroll whenever a new question, typing indicator, or reply appears.
  useEffect(() => {
    if (isOpen && messagesRef.current) {
      messagesRef.current.scrollTo({
        top: messagesRef.current.scrollHeight,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    }
  }, [messages, isOpen, isTyping]);

  const toggleChat = () => {
    clearTimeout(timerRef.current);
    setIsOpen((prev) => !prev);
  };

  const closeChat = () => {
    clearTimeout(timerRef.current);
    setIsOpen(false);
  };

  // Add exactly one temporary typing bubble for the newest question.
  const handleQuestion = (item) => {
    if (isTyping || replyTimerRef.current !== null) return;

    setIsTyping(true);

    setMessages((prev) => [
      ...prev,
      {
        type: "user",
        text: item.question,
      },
      {
        type: "typing",
        text: "",
      },
    ]);

    replyTimerRef.current = setTimeout(() => {
      // Replace the temporary loading bubble, preserving older messages.
      setMessages((prev) =>
        prev.map((message) =>
          message.type === "typing"
            ? {
                type: "bot",
                text: item.answer,
                link: item.link || null,
              }
            : message
        )
      );

      setIsTyping(false);
      replyTimerRef.current = null;
    }, 1500);
  };

  return (
    <div className="chat-widget">
      {isOpen && (
        <div className="chat-popup">
          {/* Chat Header */}
          <div className="chat-header">
            <div className="chat-avatar-container">
              <img
                src={profileImage}
                alt="James Francis Rodriguez"
                className="chat-avatar"
              />
              <span className="chat-online-dot" />
            </div>

            <div className="chat-header-info">
              <h4>James Francis Rodriguez</h4>
              <p>
                <span className="chat-status-dot" />
                Accepting inquiries
              </p>
            </div>

            <button
              type="button"
              className="chat-close-button"
              onClick={closeChat}
              aria-label="Close chat"
            >
              <X size={20} />
            </button>
          </div>

          {/* Scrollable Chat Messages */}
          <div
            className="chat-body chat-conversation"
            ref={messagesRef}
            role="log"
            aria-live="polite"
          >
            <div className="chat-message">
              <p>👋 Hello, good day!</p>
              <p>What can I help you with today?</p>
            </div>

            {/* Render the loading indicator only for the temporary message. */}
            {messages.map((message, index) => (
              <div
                key={`${index}-${message.type}`}
                className={`chat-bubble ${
                  message.type === "typing"
                    ? "bot chat-typing"
                    : message.type
                }`}
              >
                {message.type === "typing" ? (
                  <div
                    className="chat-typing-dots"
                    role="status"
                    aria-label="Preparing automated reply"
                  >
                    <span aria-hidden="true" />
                    <span aria-hidden="true" />
                    <span aria-hidden="true" />
                  </div>
                ) : (
                  <>
                    <p>{message.text}</p>

                    {message.link && (
                      <a
                        href={message.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="chat-facebook-button"
                      >
                        <ExternalLink size={17} />
                        Message Me on Facebook
                      </a>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>

          {/* Quick Reply Selections */}
          <div className="chat-quick-replies">
            <p className="chat-quick-label">Select a question:</p>

            {questions.map((item) => (
              <button
                type="button"
                key={item.id}
                className="chat-question-button"
                onClick={() => handleQuestion(item)}
                disabled={isTyping}
              >
                <span>{item.question}</span>
                <ChevronRight size={15} />
              </button>
            ))}
          </div>

          {/* Chat Footer */}
          <div className="chat-footer">
            <a
              href="#contact"
              className="chat-inquiry-button"
              onClick={closeChat}
            >
              <Send size={16} />
              Start an Inquiry
            </a>

            <p className="chat-automated-label">Automated quick replies</p>
          </div>
        </div>
      )}

      {/* Only show the floating button when closed. */}
      {!isOpen && (
        <button
          type="button"
          className="chat-toggle-button"
          onClick={toggleChat}
          aria-label="Open chat"
          aria-expanded={false}
        >
          <MessageCircle size={25} />
          <span className="chat-toggle-text">Let's Chat</span>
          <span className="chat-active-indicator" />
        </button>
      )}
    </div>
  );
}
