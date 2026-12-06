import { useEffect, useState, type RefObject } from "react";
import { useCursor } from "../contexts/CursorContext";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

export type PrototypeWork = {
  title: string;
  context: string;
  credit: string;
  prototypeUrl: string;
  youtubeId?: string;
};

type View = "prototype" | "video";

// Opens a live prototype (and its video) inside the portfolio instead of sending people to another site.
// Radix Dialog handles focus trapping, Escape to close, and returning focus to the card.
export function PrototypeViewer({
  work,
  open,
  onOpenChange,
  returnFocusRef,
  initialView = "prototype",
}: {
  work: PrototypeWork;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
  initialView?: View;
}) {
  const [view, setView] = useState<View>(initialView);
  const { setHideCursor } = useCursor();

  // Each time the viewer opens, start on the view the caller asked for.
  useEffect(() => {
    if (open) setView(initialView);
  }, [open, initialView]);

  // The custom cursor can't follow the pointer into the iframe, so the viewer uses the normal cursor.
  useEffect(() => {
    if (!open) return;
    setHideCursor(true);
    return () => setHideCursor(false);
  }, [open, setHideCursor]);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) setView("prototype");
        onOpenChange(next);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay data-native-cursor className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          data-native-cursor
          onCloseAutoFocus={(e) => {
            if (!returnFocusRef?.current) return;
            e.preventDefault();
            returnFocusRef.current.focus();
          }}
          className="fixed inset-0 z-[61] flex flex-col p-3 sm:p-6 md:p-8 overscroll-contain focus:outline-none"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 mb-3 sm:mb-4 max-w-6xl w-full mx-auto">
            <div className="min-w-0">
              <Dialog.Title className="text-lg sm:text-xl font-medium text-white leading-tight">
                {work.title}
              </Dialog.Title>
              <Dialog.Description className="text-[#A7A7A7] text-xs sm:text-sm leading-relaxed">
                {work.context}, {work.credit}
              </Dialog.Description>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {work.youtubeId && (
                <div role="tablist" aria-label="View" className="flex rounded-full border border-white/15 p-1">
                  {(["prototype", "video"] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      role="tab"
                      aria-selected={view === v}
                      onClick={() => setView(v)}
                      className={`px-3 sm:px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                        view === v ? "bg-white text-black" : "text-white/70 hover:text-white"
                      }`}
                    >
                      {v === "prototype" ? "Prototype" : "Video"}
                    </button>
                  ))}
                </div>
              )}
              <Dialog.Close
                aria-label="Close"
                className="size-10 rounded-full bg-white text-black flex items-center justify-center hover:bg-white/85 transition-colors"
              >
                <X size={18} aria-hidden="true" />
              </Dialog.Close>
            </div>
          </div>

          <div className="relative flex-1 min-h-0 max-w-6xl w-full mx-auto rounded-xl overflow-hidden border border-white/10 bg-[#111]">
            {view === "prototype" ? (
              <iframe
                key="prototype"
                src={work.prototypeUrl}
                title={`${work.title} interactive prototype`}
                className="absolute inset-0 w-full h-full"
                allow="clipboard-write; fullscreen"
              />
            ) : (
              <iframe
                key="video"
                src={`https://www.youtube-nocookie.com/embed/${work.youtubeId}?rel=0`}
                title={`${work.title} video`}
                className="absolute inset-0 w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
