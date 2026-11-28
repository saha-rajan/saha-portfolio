import { motion } from "motion/react";
import { Menu, X, User, FileText, Mail, Gamepad2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Ellipse from "../../imports/Ellipse79";
import { useCursor } from "../contexts/CursorContext";
import { trackEvent } from "../utils/analytics";

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);
  const location = useLocation();
  const navigate = useNavigate();
  const { setHideCursor } = useCursor();

  const links = [
    { name: "Works", href: "/#works" },
    { name: "Studio", href: "/#studio" },
    { name: "Write", href: "/#write" },
    { name: "Recommendations", href: "/#recommendations" },
  ];

  const [isScrolled, setIsScrolled] = useState(false);

  // Handle scroll direction
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Show header when scrolling up, hide when scrolling down
      if (isOpen || currentScrollY < lastScrollY.current || currentScrollY < 10) {
        setIsVisible(true);
      }
      
      lastScrollY.current = currentScrollY;
      setIsScrolled(currentScrollY > 20);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isOpen]);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Helper to handle smooth scroll if on homepage, or navigation if not
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setIsOpen(false);
    
    if (href.startsWith('/#')) {
      const id = href.replace('/#', '');
      
      // If we're already on homepage, just scroll
      if (location.pathname === '/') {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }
      } else {
        // Navigate to homepage first, then scroll
        navigate('/');
        setTimeout(() => {
          const element = document.getElementById(id);
          if (element) {
            element.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
          }
        }, 100);
      }
    } else {
      navigate(href);
    }
  };

  const containerClass = `w-full px-4 md:px-6 flex items-center justify-between transition-[padding] duration-200 ${isScrolled ? "py-4" : "py-8"}`;

  return (
    <>
    <motion.header
      initial={{ y: 0 }}
      animate={{ y: isVisible ? 0 : -100 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="fixed top-0 left-0 right-0 z-50 text-white pointer-events-none"
    >
      <div className={containerClass}>
        {/* the logo lives in its own layer below so only it inverts against the page */}
        <div className="w-[34px] h-[34px]" aria-hidden="true" />


        {/* Odu Raja game, About, Resume and Contact as small icons in translucent circles, each with a label on hover/focus */}
        <div className="hidden md:flex items-center gap-3">
          {[
            { label: "Play Odu Raja", icon: Gamepad2, href: "https://odu-raja.onrender.com/", onClick: () => trackEvent("navigation_click", { destination: "odu_raja_game" }) },
            { label: "About", icon: User, to: "/about", onClick: undefined },
            { label: "Resume", icon: FileText, href: "/Thiruvenkata_Saha_Rajan_Resume.pdf", onClick: () => trackEvent("download_resume", { link_name: "resume_header" }) },
            { label: "Contact", icon: Mail, to: "/contact", onClick: () => trackEvent("navigation_click", { destination: "/contact" }) },
          ].map(({ label, icon: Icon, to, href, onClick }) => {
            const className = "pointer-events-auto group/icon relative flex size-10 items-center justify-center rounded-full border border-white/10 bg-[#141414]/60 backdrop-blur-md text-white transition-colors duration-200 hover:bg-[#141414]/85 hover:border-white/20";
            const inner = (
              <>
                <Icon size={17} strokeWidth={1.75} aria-hidden="true" />
                <span className="pointer-events-none absolute top-full mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-black opacity-0 transition-opacity duration-150 group-hover/icon:opacity-100 group-focus-visible/icon:opacity-100">
                  {label}
                </span>
              </>
            );
            const hover = { onMouseEnter: () => setHideCursor(true), onMouseLeave: () => setHideCursor(false) };
            return href ? (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in a new tab)`} onClick={onClick} className={className} {...hover}>
                {inner}
              </a>
            ) : (
              <Link key={label} to={to!} aria-label={label} onClick={onClick} className={className} {...hover}>
                {inner}
              </Link>
            );
          })}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden pointer-events-auto flex size-10 items-center justify-center rounded-full border border-white/10 bg-[#141414]/60 backdrop-blur-md"
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
        >
          {isOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <motion.nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="md:hidden pointer-events-auto bg-black border-t border-white/10"
        >
          <div className="px-6 py-4 space-y-4">
            <a
              href="https://odu-raja.onrender.com/"
              onClick={() => { setIsOpen(false); trackEvent("navigation_click", { destination: "odu_raja_game" }); }}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm font-medium hover:text-gray-400 transition-colors"
            >
              <Gamepad2 size={16} strokeWidth={1.75} aria-hidden="true" />
              Play Odu Raja
            </a>
            {links.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="block text-sm font-medium hover:text-gray-400 transition-colors"
              >
                {link.name}
              </Link>
            ))}
            <Link
              to="/about"
              onClick={() => setIsOpen(false)}
              className="block text-sm font-medium hover:text-gray-400 transition-colors"
            >
              About
            </Link>
            <a
              href="/Thiruvenkata_Saha_Rajan_Resume.pdf" onClick={() => { setIsOpen(false); trackEvent("download_resume", { link_name: "resume_header_mobile" }); }}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-sm font-medium hover:text-gray-400 transition-colors"
            >
              Resume
            </a>
            <Link
              to="/contact"
              onClick={() => setIsOpen(false)}
              className="block text-sm font-medium hover:text-gray-400 transition-colors"
            >
              Contact
            </Link>
          </div>
        </motion.nav>
      )}
    </motion.header>

    {/* Logo layer: white on dark, flips dark over light content (difference blend) */}
    <div className="fixed top-0 left-0 right-0 z-[51] pointer-events-none mix-blend-difference text-white">
      <div className={containerClass}>
        <Link to="/" className="pointer-events-auto w-[34px] h-[34px]" aria-label="Saha Rajan home">
          <Ellipse />
        </Link>
      </div>
    </div>
    </>
  );
}