import { createBrowserRouter, RouterProvider, useLocation, Outlet } from "react-router-dom";
import { useEffect } from "react";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { ChakkuProvider, ChakkuOverlay } from "./contexts/ChakkuContext";
import { CursorProvider } from "./contexts/CursorContext";
import { useCursor } from "./contexts/CursorContext";
import { Home } from "./pages/Home";
import { ChemoBuddyCaseStudy } from "./pages/ChemoBuddyCaseStudy";
import { AuraCaseStudy } from "./pages/AuraCaseStudy";
import { About } from "./pages/About";
import { StudioDetail } from "./pages/StudioDetail";
// Aisle is hidden while its design is reworked; restore this import and its route to bring it back.
// import { AIsleCaseStudy } from "./pages/AIsleCaseStudy";
import { RelayCaseStudy } from "./pages/RelayCaseStudy";
import { Minus1CaseStudy } from "./pages/Minus1CaseStudy";
import Grid from "../imports/Grid";
import { isAnalyticsEnabled } from "./utils/analytics";
import { MotionConfig } from "motion/react";

// Google Analytics
declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
  }
}

function Layout() {
  const location = useLocation();
  const isStudioPage = location.pathname === "/studio";
  const { setHideCursor } = useCursor();
  // Reset cursor visibility on route change UNLESS mouse is over a cursor-hide element
  useEffect(() => {
    const timer = setTimeout(() => {
      const x = (window as any).mouseX || 0;
      const y = (window as any).mouseY || 0;
      const elems = document.elementsFromPoint(x, y);
      const isOverHideElem = elems.some(
        (el) =>
          el.getAttribute("data-cursor-hide") === "true" ||
          el.closest('[data-cursor-hide="true"]') !== null
      );
      if (!isOverHideElem) {
        setHideCursor(false);
      }
    }, 50);
    return () => clearTimeout(timer);
  }, [location.pathname, setHideCursor]);

    // Track page views with Google Analytics and update Page Title
  useEffect(() => {
    // 1. Update document title dynamically based on route
    const pathTitles: Record<string, string> = {
      "/": "Saha's Portfolio",
      "/about": "About | Saha's Portfolio",
      "/studio": "Studio | Saha's Portfolio",
      "/works/chemobuddy": "Chemo Buddy Case Study | Saha's Portfolio",
      "/works/aura": "AURA Case Study | Saha's Portfolio",
      "/works/relay": "Relay Case Study | Saha's Portfolio",
      "/works/minus1": "minus1 Case Study | Saha's Portfolio",
      // these two render the homepage
      "/works/art-gallery": "Saha's Portfolio",
      "/works/e-commerce": "Saha's Portfolio",
    };
    
    const newTitle = pathTitles[location.pathname] || "Page Not Found | Saha's Portfolio";
    document.title = newTitle;

    // 2. Send to GA4
    if (window.gtag && isAnalyticsEnabled()) {
      window.gtag('config', 'G-9ZHMPW32L4', {
        page_path: location.pathname + location.search,
        page_title: newTitle
      });
    }
  }, [location]);

  return (
    <ChakkuProvider>
    <div className="min-h-screen bg-black text-white selection:bg-white selection:text-black relative">

      {!isStudioPage && (
        <div className="fixed inset-0 z-0 flex justify-center pointer-events-none">
          <div className="h-full overflow-hidden flex justify-center w-full">
            <Grid />
          </div>
        </div>
      )}

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-white focus:px-4 focus:py-2 focus:text-black"
      >
        Skip to content
      </a>
      <div className="relative z-10">
        {!isStudioPage && <Header />}
        <main id="main-content" tabIndex={-1}>
          <Outlet />
        </main>
        {!isStudioPage && <Footer />}
      </div>

      </div>
      <ChakkuOverlay />
    </ChakkuProvider>
  );
}

import { RootErrorBoundary } from "./components/ErrorBoundary";
import { NotFound } from "./pages/NotFound";
import { Navigate } from "react-router-dom";

const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <RootErrorBoundary />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/about",
        element: <About />,
      },
      {
        // the contact page is gone; Contact now opens an email, so old links land home
        path: "/contact",
        element: <Navigate to="/" replace />,
      },
      {
        path: "/studio",
        element: <StudioDetail />,
      },
      {
        path: "/works/chemobuddy",
        element: <ChemoBuddyCaseStudy />,
      },
      {
        path: "/works/aura",
        element: <AuraCaseStudy />,
      },
      {
        // Aisle is hidden for now: send visitors home
        path: "/works/aisle",
        element: <Navigate to="/" replace />,
      },
      {
        path: "/works/relay",
        element: <RelayCaseStudy />,
      },
      {
        path: "/works/minus1",
        element: <Minus1CaseStudy />,
      },
      {
        path: "/works/art-gallery",
        element: <Home />,
      },
      {
        path: "/works/e-commerce",
        element: <Home />,
      },
      // Aliases / Redirects
      {
        path: "/works/aio",
        element: <Navigate to="/" replace />,
      },
      {
        path: "/works/chemo-buddy",
        element: <Navigate to="/works/chemobuddy" replace />,
      },
      // The Arizona Yoga case study was removed; old links land on the home page.
      {
        path: "/works/arizona-yoga-studio",
        element: <Navigate to="/" replace />,
      },
      {
        path: "/works/yoga",
        element: <Navigate to="/" replace />,
      },
      {
        path: "/resume",
        element: <Navigate to="/about" replace />,
      },
      {
        path: "/experience",
        element: <Navigate to="/about" replace />,
      },
      // Catch-all for 404
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
]);

function App() {
  // Initialize Google Analytics
  useEffect(() => {
    // Check for opt-out flag in URL
    if (window.location.search.includes('ignore_me=true')) {
      localStorage.setItem('ignore_analytics', 'true');
      alert('Analytics tracking successfully disabled for your browser!');
    }

    // Don't inject analytics (GA or Clarity) anywhere but the live site, or if ignored
    if (!isAnalyticsEnabled()) {
      console.log('Analytics disabled for this session.');
      return;
    }

    // Microsoft Clarity
    const clarityScript = document.createElement('script');
    clarityScript.innerHTML = `
      (function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
      })(window, document, "clarity", "script", "yu1vjuk8wn");
    `;
    document.head.appendChild(clarityScript);

    // Load gtag.js script
    const script1 = document.createElement('script');
    script1.async = true;
    script1.src = 'https://www.googletagmanager.com/gtag/js?id=G-9ZHMPW32L4';
    document.head.appendChild(script1);

    // Initialize gtag
    const script2 = document.createElement('script');
    script2.innerHTML = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-9ZHMPW32L4');
    `;
    document.head.appendChild(script2);

    return () => {
      // Cleanup scripts on unmount
      document.head.removeChild(script1);
      document.head.removeChild(script2);
      document.head.removeChild(clarityScript);
    };
  }, []);

  return (
    <CursorProvider>
      <MotionConfig reducedMotion="user">
        <RouterProvider router={router} />
      </MotionConfig>
    </CursorProvider>
  );
}

export default App;