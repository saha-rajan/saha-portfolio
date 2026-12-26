import svgPaths from "../../imports/svg-cxqqlnkn3m";
import { useCursor } from "../contexts/CursorContext";
import { useState } from "react";
import { motion } from "motion/react";
import { trackEvent } from "../utils/analytics";

export function Footer() {
  const { setHideCursor } = useCursor();
  const [linkedInPosition, setLinkedInPosition] = useState({ x: 0, y: 0 });
  const [emailPosition, setEmailPosition] = useState({ x: 0, y: 0 });
  const [arrowPosition, setArrowPosition] = useState({ x: 0, y: 0 });
  
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  const handleLinkedInMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const button = e.currentTarget;
    const rect = button.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    
    const maxMove = 12;
    const clampedX = Math.max(-maxMove, Math.min(maxMove, x * 0.25));
    const clampedY = Math.max(-maxMove, Math.min(maxMove, y * 0.25));
    
    setLinkedInPosition({ x: clampedX, y: clampedY });
  };

  const handleEmailMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const button = e.currentTarget;
    const rect = button.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    
    const maxMove = 12;
    const clampedX = Math.max(-maxMove, Math.min(maxMove, x * 0.25));
    const clampedY = Math.max(-maxMove, Math.min(maxMove, y * 0.25));
    
    setEmailPosition({ x: clampedX, y: clampedY });
  };

  const handleArrowMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget;
    const rect = button.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    
    const maxMove = 12;
    const clampedX = Math.max(-maxMove, Math.min(maxMove, x * 0.25));
    const clampedY = Math.max(-maxMove, Math.min(maxMove, y * 0.25));
    
    setArrowPosition({ x: clampedX, y: clampedY });
  };

  return (
    <footer data-snow className="relative bg-black border-t border-[#333] overflow-hidden">
      {/* Content Container */}
      <div className="relative z-10 max-w-[1200px] mx-auto px-8 md:px-16 lg:px-24 py-8 md:py-16">
        <div className="flex justify-between items-center w-full">
          <div className="flex gap-2 sm:gap-10 items-center">
            <div className="flex gap-1.5 sm:gap-3 items-center text-sm sm:text-base md:text-xl font-medium text-white">
              <span>.</span>
              <a 
                href="https://www.linkedin.com/in/saharajan/" onClick={() => trackEvent("outbound_click", { link_name: "linkedin_footer" })} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="px-3 sm:px-6 py-3 rounded-md min-h-11 hover:bg-[#282834] transition duration-300 overflow-hidden"
                onMouseEnter={() => setHideCursor(true)}
                onMouseLeave={() => {
                  setHideCursor(false);
                  setLinkedInPosition({ x: 0, y: 0 });
                }}
                onMouseMove={handleLinkedInMouseMove}
              >
                <motion.span
                  className="inline-block"
                  animate={{ x: linkedInPosition.x, y: linkedInPosition.y }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 300, 
                    damping: 20,
                    mass: 0.5
                  }}
                >
                  LinkedIn
                </motion.span>
              </a>
            </div>
            <div className="flex gap-1.5 sm:gap-3 items-center text-sm sm:text-base md:text-xl font-medium text-white">
              <span>.</span>
              <a 
                href="mailto:thiruvenkata.saha@gmail.com" onClick={() => trackEvent("outbound_click", { link_name: "email_footer" })} 
                className="px-3 sm:px-6 py-3 rounded-md min-h-11 hover:bg-[#282834] transition duration-300 relative z-50 overflow-hidden"
                onMouseEnter={() => setHideCursor(true)}
                onMouseLeave={() => {
                  setHideCursor(false);
                  setEmailPosition({ x: 0, y: 0 });
                }}
                onMouseMove={handleEmailMouseMove}
              >
                <motion.span
                  className="inline-block"
                  animate={{ x: emailPosition.x, y: emailPosition.y }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 300, 
                    damping: 20,
                    mass: 0.5
                  }}
                >
                  Email
                </motion.span>
              </a>
            </div>
          </div>

          <button 
            onClick={scrollToTop}
            data-cursor-hide="true"
            className="px-3 sm:px-6 py-3 rounded-md min-h-11 min-w-11 flex items-center justify-center hover:bg-[#282834] transition duration-300 overflow-hidden"
            aria-label="Back to top"
            onMouseEnter={() => setHideCursor(true)}
            onMouseLeave={() => {
              setHideCursor(false);
              setArrowPosition({ x: 0, y: 0 });
            }}
            onMouseMove={handleArrowMouseMove}
          >
            <motion.div
              className="inline-block"
              animate={{ x: arrowPosition.x, y: arrowPosition.y }}
              transition={{ 
                type: "spring", 
                stiffness: 300, 
                damping: 20,
                mass: 0.5
              }}
            >
              <div className="flex-none rotate-90">
                <div className="w-[12px] h-[21px] sm:w-[17.42px] sm:h-[30.32px]">
                  <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 17.4214 30.3204">
                    <path d={svgPaths.p2d439d20} fill="white" id="Icon / chevron.left" />
                  </svg>
                </div>
              </div>
            </motion.div>
          </button>
        </div>

        <div className="mt-12 sm:mt-24 flex flex-col md:flex-row justify-between items-start md:items-center gap-2 md:gap-4 text-[11px] sm:text-xs md:text-sm text-[#8C8C8C]">
          <p className="cursor-line-effect">© 2025 THIRUVENKATA SAHA. ALL RIGHTS RESERVED.</p>
          <p className="cursor-line-effect">DESIGNED & DEVELOPED WITH CARE BY SAHA.</p>
        </div>
      </div>
    </footer>
  );
}