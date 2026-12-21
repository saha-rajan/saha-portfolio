import { motion, useReducedMotion } from "motion/react";
import { Menu, X, User, FileText, Mail, Gamepad2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Ellipse from "../../imports/Ellipse79";
import { useCursor } from "../contexts/CursorContext";
import { trackEvent } from "../utils/analytics";


const CONTACT_MAILTO = "mailto:thiruvenkata.saha@gmail.com";

// an email link opens the mail app in place; any other outside link opens in a new tab
const linkTarget = (href: string, label: string) =>
  href.startsWith("mailto:")
    ? { "aria-label": `${label} (email thiruvenkata.saha@gmail.com)` }
    : { target: "_blank", rel: "noopener noreferrer", "aria-label": `${label} (opens in a new tab)` };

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
    { name: "Recommendations", href: "/#recommendations" },
  ];

  const [isScrolled, setIsScrolled] = useState(false);
  // Case studies keep the header quiet: no game, About, Resume or Contact, just a slot the page can fill
  const isCaseStudy = location.pathname.startsWith("/works/");
  const reduceMotion = useReducedMotion();
  const mobileRow = "flex min-h-11 items-center rounded-xl px-3 text-[15px] text-white/90 transition-colors hover:bg-white/5 focus-visible:bg-white/5 focus-visible:outline-none";

  // Escape closes the mobile menu
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setIsOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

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
        <div className="flex items-center gap-3">
        {isCaseStudy && <div id="case-header-slot" className="pointer-events-auto flex items-center" />}
        {!isCaseStudy && <div className="hidden md:flex items-center gap-3">
          {[
            { label: "Play Odu Raja", icon: Gamepad2, href: "https://odu-raja.onrender.com/", onClick: () => trackEvent("navigation_click", { destination: "odu_raja_game" }) },
            { label: "About", icon: User, to: "/about", onClick: undefined },
            { label: "Resume", icon: FileText, href: "/Thiruvenkata_Saha_Rajan_Resume.pdf", onClick: () => trackEvent("download_resume", { link_name: "resume_header" }) },
            { label: "Contact", icon: Mail, href: CONTACT_MAILTO, onClick: () => trackEvent("navigation_click", { destination: "email" }) },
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
              <a key={label} href={href} {...linkTarget(href, label)} onClick={onClick} className={className} {...hover} data-game-icon={label === "Play Odu Raja" ? "" : undefined}>
                {inner}
              </a>
            ) : (
              <Link key={label} to={to!} aria-label={label} onClick={onClick} className={className} {...hover}>
                {inner}
              </Link>
            );
          })}
        </div>}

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
      </div>

      {/* Mobile Nav: a dark translucent panel in the header's language, mono type, 44px rows */}
      {isOpen && (
        <motion.nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0.12 : 0.2, ease: "easeOut" }}
          className="md:hidden pointer-events-auto mx-4 -mt-1 rounded-2xl border border-white/10 bg-[#0d0d0d]/90 backdrop-blur-md p-2"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          <ul className="flex flex-col">
            {links.map((link) => (
              <li key={link.name}>
                <Link to={link.href} onClick={(e) => handleNavClick(e, link.href)} className={mobileRow}>
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
          {!isCaseStudy && <>
          <div className="my-2 h-px bg-white/10" aria-hidden="true" />
          <ul className="flex flex-col">
            {[
              { label: "About", icon: User, to: "/about", onClick: undefined },
              { label: "Resume", icon: FileText, href: "/Thiruvenkata_Saha_Rajan_Resume.pdf", onClick: () => trackEvent("download_resume", { link_name: "resume_header_mobile" }) },
              { label: "Contact", icon: Mail, href: CONTACT_MAILTO, onClick: () => trackEvent("navigation_click", { destination: "email" }) },
              { label: "Play Odu Raja", icon: Gamepad2, href: "https://odu-raja.onrender.com/", onClick: () => trackEvent("navigation_click", { destination: "odu_raja_game" }) },
            ].map(({ label, icon: Icon, to, href, onClick }) => {
              const inner = (
                <>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#141414]/60" aria-hidden="true">
                    <Icon size={15} strokeWidth={1.75} />
                  </span>
                  {label}
                </>
              );
              const handle = () => { setIsOpen(false); onClick?.(); };
              return (
                <li key={label}>
                  {href ? (
                    <a href={href} {...linkTarget(href, label)} onClick={handle} className={`${mobileRow} gap-3`}>
                      {inner}
                    </a>
                  ) : (
                    <Link to={to!} onClick={handle} className={`${mobileRow} gap-3`}>
                      {inner}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
          </>}
        </motion.nav>
      )}
    </motion.header>

    {/* Logo layer: white on dark, flips dark over light content (difference blend) */}
    <div className="fixed top-0 left-0 right-0 z-[51] pointer-events-none mix-blend-difference text-white">
      <div className={containerClass}>
        <Link to="/" className="pointer-events-auto relative block w-[34px] h-[34px] before:absolute before:-inset-[5px]" aria-label="Saha Rajan home">
          <Ellipse />
        </Link>
      </div>
    </div>
    </>
  );
}