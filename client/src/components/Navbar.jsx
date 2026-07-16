import { useState, useEffect } from "react";
import { Menu, X, Sun, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { darkMode, toggleTheme } = useTheme();

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "auto";

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        {/* Logo */}
        <a
          href="#"
          className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white"
        >
          RelayCRM
        </a>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          <a
            href="#features"
            className="text-sm text-zinc-600 transition hover:text-black dark:text-zinc-400 dark:hover:text-white"
          >
            Features
          </a>

          <a
            href="#pricing"
            className="text-sm text-zinc-600 transition hover:text-black dark:text-zinc-400 dark:hover:text-white"
          >
            Pricing
          </a>

          <a
            href="#testimonials"
            className="text-sm text-zinc-600 transition hover:text-black dark:text-zinc-400 dark:hover:text-white"
          >
            Testimonials
          </a>

          <a
            href="#faq"
            className="text-sm text-zinc-600 transition hover:text-black dark:text-zinc-400 dark:hover:text-white"
          >
            FAQ
          </a>

          <a
            href="#contact"
            className="rounded-xl bg-black px-5 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:scale-[1.02] hover:bg-zinc-800 active:scale-95 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
          >
            Get Demo
          </a>
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="cursor-pointer rounded-xl p-2 transition hover:bg-zinc-100 dark:text-white dark:hover:bg-zinc-800"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg p-2 transition hover:bg-zinc-100 dark:text-white dark:hover:bg-zinc-800 md:hidden"
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        className={`overflow-hidden transition-all duration-300 md:hidden ${
          menuOpen
            ? "max-h-[500px] border-t border-zinc-200 dark:border-zinc-800"
            : "max-h-0"
        }`}
      >
        <div className="flex flex-col bg-white px-6 py-6 dark:bg-zinc-950">
          <a
            href="#features"
            onClick={closeMenu}
            className="py-3 text-zinc-700 transition hover:text-black dark:text-zinc-400 dark:hover:text-white"
          >
            Features
          </a>

          <a
            href="#pricing"
            onClick={closeMenu}
            className="py-3 text-zinc-700 transition hover:text-black dark:text-zinc-400 dark:hover:text-white"
          >
            Pricing
          </a>

          <a
            href="#testimonials"
            onClick={closeMenu}
            className="py-3 text-zinc-700 transition hover:text-black dark:text-zinc-400 dark:hover:text-white"
          >
            Testimonials
          </a>

          <a
            href="#faq"
            onClick={closeMenu}
            className="py-3 text-zinc-700 transition hover:text-black dark:text-zinc-400 dark:hover:text-white"
          >
            FAQ
          </a>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-zinc-300 py-3 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-white dark:hover:bg-zinc-800"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            {darkMode ? "Light Mode" : "Dark Mode"}
          </button>

          <a
            href="#contact"
            onClick={closeMenu}
            className="mt-4 rounded-xl bg-black px-5 py-3 text-center font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
          >
            Get Demo
          </a>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
