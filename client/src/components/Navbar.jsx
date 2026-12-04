import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Sun, Moon, ArrowRight, Lock } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const NAV_LINKS = [
  { id: "hero", label: "Home" },
  { id: "features", label: "Features" },
  { id: "solutions", label: "Solutions" },
  { id: "pricing", label: "Pricing" },
  { id: "testimonials", label: "Use Cases" },
  { id: "faq", label: "FAQ" },
  { id: "contact", label: "Contact" },
];

export const BrandLogo = ({ size = "md" }) => (
  <span className="inline-flex items-center gap-2.5">
    <span
      className={`inline-flex items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs dark:bg-indigo-500 ${
        size === "sm" ? "h-8 w-8" : "h-9 w-9"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={size === "sm" ? "h-4 w-4" : "h-5 w-5"}
        aria-hidden="true"
      >
        <path
          d="M5 6.5C5 5.67 5.67 5 6.5 5H18.5C19.33 5 20 5.67 20 6.5C20 7.33 19.33 8 18.5 8H8V11H15.5C16.33 11 17 11.67 17 12.5C17 13.33 16.33 14 15.5 14H8V18.5C8 19.33 7.33 20 6.5 20C5.67 20 5 19.33 5 18.5V6.5Z"
          fill="currentColor"
        />
        <circle cx="17.5" cy="17.5" r="2.25" fill="#C7D2FE" />
      </svg>
    </span>
    <span
      className={`font-semibold tracking-tight text-zinc-950 dark:text-white ${
        size === "sm" ? "text-lg" : "text-xl"
      }`}
    >
      Flow<span className="text-indigo-600 dark:text-indigo-400">CRM</span>
    </span>
  </span>
);

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const { darkMode, toggleTheme } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(
      Boolean,
    );
    if (sections.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const scrollToSection = (id) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 ${
        scrolled
          ? "border-b border-zinc-200/80 bg-white/90 shadow-xs backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/90"
          : "border-b border-transparent bg-white/75 backdrop-blur-sm dark:bg-zinc-950/75"
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-[72px]"
      >
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection("hero");
          }}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
        >
          <BrandLogo />
        </a>

        <div className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </div>

        <div className="hidden items-center gap-2.5 lg:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            className="cursor-pointer rounded-xl border border-zinc-200 p-2 text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-900"
          >
            <Lock size={14} />
            CRM Login
          </Link>

          <button
            type="button"
            onClick={() => scrollToSection("contact")}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-700 active:scale-[0.98] dark:bg-indigo-500 dark:hover:bg-indigo-600"
          >
            Book a Demo
            <ArrowRight size={15} />
          </button>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            className="rounded-xl border border-zinc-200 p-2 text-zinc-700 dark:border-zinc-800 dark:text-zinc-300"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="rounded-xl border border-zinc-200 p-2 text-zinc-700 dark:border-zinc-800 dark:text-zinc-200"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-zinc-200 bg-white px-4 pb-6 pt-3 dark:border-zinc-800 dark:bg-zinc-950 lg:hidden">
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
                className={`rounded-xl px-3 py-2.5 text-sm font-medium ${
                  activeSection === item.id
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300"
                    : "text-zinc-700 dark:text-zinc-300"
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <Link
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-700 dark:border-zinc-800 dark:text-zinc-200"
            >
              <Lock size={14} />
              CRM Login
            </Link>
            <button
              type="button"
              onClick={() => scrollToSection("contact")}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white dark:bg-indigo-500"
            >
              Book a Demo
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
