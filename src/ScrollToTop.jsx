import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export default function ScrollToTop() {

  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {

    const handleScroll = () => {
      setIsVisible(window.scrollY > 350);
    };

    handleScroll();

    window.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );
    };

  }, []);

  const scrollToTop = () => {

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "instant" : "smooth",
    });

  };

  if (!isVisible) return null;

  return (
    <button
      type="button"
      className="scroll-top-widget"
      onClick={scrollToTop}
      aria-label="Scroll back to top"
      title="Back to Top"
    >

      <ArrowUp size={23} strokeWidth={2} />

    </button>
  );
}