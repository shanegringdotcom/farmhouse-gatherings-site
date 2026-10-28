import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, m, useReducedMotion, type PanInfo } from "motion/react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

// An Airbnb-style gallery: a scrollable "photo tour" (view A) that opens
// first, and a near-black lightbox (view B) layered above it when a photo is
// tapped. Both overlays live in one portal so Esc/Tab/focus only ever have
// to reason about a single subtree.

type Photo = { src: string; alt: string; caption?: string };

type Props = {
  photos: Photo[];
  open: boolean;
  startIndex: number;
  onClose: () => void;
};

const SWIPE_OFFSET = 80;
const SWIPE_VELOCITY = 500;

// Airbnb's repeating layout: one full-width photo, then a side-by-side pair,
// then full-width again. Grouped once up front rather than re-derived per
// render.
const toRows = (photos: Photo[]) => {
  const rows: { index: number; photo: Photo }[][] = [];
  let i = 0;
  let full = true;
  while (i < photos.length) {
    if (full) {
      rows.push([{ index: i, photo: photos[i] }]);
      i += 1;
    } else {
      const pair = [{ index: i, photo: photos[i] }];
      i += 1;
      if (photos[i]) {
        pair.push({ index: i, photo: photos[i] });
        i += 1;
      }
      rows.push(pair);
    }
    full = !full;
  }
  return rows;
};

// Tab-cycles focus within whichever overlay is currently on top — a minimal
// trap, not a full a11y library, since there's only ever one dialog active.
const trapTab = (container: HTMLElement | null, e: React.KeyboardEvent) => {
  if (e.key !== "Tab" || !container) return;
  const focusable = container.querySelectorAll<HTMLElement>(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  if (focusable.length === 0) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
};

const PhotoGallery = ({ photos, open, startIndex, onClose }: Props) => {
  // Guards the portal/document access below — false during SSR and for the
  // first client render, so the prerendered HTML never contains this markup.
  const [mounted, setMounted] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState(0);
  const reducedMotion = useReducedMotion();

  const tourRef = useRef<HTMLDivElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const closeTourRef = useRef<HTMLButtonElement>(null);
  const closeLightboxRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const photoRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => setMounted(true), []);

  // Lock the page while the gallery is up, and hand focus back to whatever
  // opened it once it closes.
  useEffect(() => {
    if (!open) return;
    triggerRef.current = document.activeElement as HTMLElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
      triggerRef.current?.focus?.();
    };
  }, [open]);

  // Each time it opens: back to the tour, focus the close button, and scroll
  // the tapped photo into view.
  useEffect(() => {
    if (!open) return;
    setLightboxIndex(null);
    closeTourRef.current?.focus();
    const frame = requestAnimationFrame(() => {
      photoRefs.current[startIndex]?.scrollIntoView({ block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [open, startIndex]);

  useEffect(() => {
    if (lightboxIndex !== null) closeLightboxRef.current?.focus();
  }, [lightboxIndex]);

  const goTo = useCallback(
    (i: number) => {
      if (i < 0 || i >= photos.length || lightboxIndex === null) return;
      setDirection(i > lightboxIndex ? 1 : -1);
      setLightboxIndex(i);
    },
    [photos.length, lightboxIndex]
  );

  // Esc backs out one layer at a time; arrows only act while the lightbox is
  // the active overlay.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxIndex !== null) setLightboxIndex(null);
        else onClose();
      } else if (lightboxIndex !== null) {
        if (e.key === "ArrowLeft") goTo(lightboxIndex - 1);
        if (e.key === "ArrowRight") goTo(lightboxIndex + 1);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, lightboxIndex, onClose, goTo]);

  // Warm the neighbours so Prev/Next feel instant.
  useEffect(() => {
    if (lightboxIndex === null) return;
    [lightboxIndex - 1, lightboxIndex + 1].forEach((i) => {
      const photo = photos[i];
      if (photo) new Image().src = photo.src;
    });
  }, [lightboxIndex, photos]);

  const handleDragEnd = (_e: unknown, info: PanInfo) => {
    if (lightboxIndex === null) return;
    const { offset, velocity } = info;
    if (offset.x < -SWIPE_OFFSET || velocity.x < -SWIPE_VELOCITY) goTo(lightboxIndex + 1);
    else if (offset.x > SWIPE_OFFSET || velocity.x > SWIPE_VELOCITY) goTo(lightboxIndex - 1);
  };

  if (!mounted) return null;

  const rows = toRows(photos);
  const lightboxPhoto = lightboxIndex !== null ? photos[lightboxIndex] : null;

  const slideVariants = {
    enter: (dir: number) => (reducedMotion ? { opacity: 0 } : { x: dir >= 0 ? 60 : -60, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => (reducedMotion ? { opacity: 0 } : { x: dir >= 0 ? -60 : 60, opacity: 0 }),
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <m.div
          key="tour"
          ref={tourRef}
          role="dialog"
          aria-modal="true"
          aria-label="The Farmhouse at Big Long Lake — photos"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onKeyDown={(e) => trapTab(tourRef.current, e)}
          className="fixed inset-0 z-[70] bg-camp-cream overflow-y-auto"
        >
          <div className="sticky top-0 z-10 bg-camp-cream/95 backdrop-blur-sm border-b border-[#2b2520]/10">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-4">
              <button
                ref={closeTourRef}
                type="button"
                onClick={onClose}
                aria-label="Close photos"
                className="rounded-full p-2 -ml-2 text-[#2b2520] hover:bg-[#2b2520]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
              >
                <X size={20} />
              </button>
              <p className="font-body text-sm font-semibold text-[#2b2520]">
                The Farmhouse at Big Long Lake — photos
              </p>
            </div>
          </div>

          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-4 sm:space-y-6">
            {rows.map((row, ri) =>
              row.length === 1 ? (
                <button
                  key={row[0].index}
                  ref={(el) => { photoRefs.current[row[0].index] = el; }}
                  type="button"
                  onClick={() => setLightboxIndex(row[0].index)}
                  className="block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary rounded-lg"
                >
                  <div className="overflow-hidden rounded-lg aspect-[3/2]">
                    <img
                      src={row[0].photo.src}
                      alt={row[0].photo.alt}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {row[0].photo.caption && (
                    <p className="font-body text-sm text-[#2b2520]/60 mt-2">{row[0].photo.caption}</p>
                  )}
                </button>
              ) : (
                <div key={ri} className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  {row.map(({ index, photo }) => (
                    <button
                      key={index}
                      ref={(el) => { photoRefs.current[index] = el; }}
                      type="button"
                      onClick={() => setLightboxIndex(index)}
                      className="block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary rounded-lg"
                    >
                      <div className="overflow-hidden rounded-lg aspect-[4/3]">
                        <img
                          src={photo.src}
                          alt={photo.alt}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {photo.caption && (
                        <p className="font-body text-sm text-[#2b2520]/60 mt-2">{photo.caption}</p>
                      )}
                    </button>
                  ))}
                </div>
              )
            )}
          </div>

          <AnimatePresence>
            {lightboxPhoto && lightboxIndex !== null && (
              <m.div
                key="lightbox"
                ref={lightboxRef}
                role="dialog"
                aria-modal="true"
                aria-label={`Photo ${lightboxIndex + 1} of ${photos.length}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onKeyDown={(e) => trapTab(lightboxRef.current, e)}
                className="fixed inset-0 z-[80] bg-[#111] flex flex-col"
              >
                <div className="flex items-center h-14 px-4 shrink-0">
                  <button
                    ref={closeLightboxRef}
                    type="button"
                    onClick={() => setLightboxIndex(null)}
                    className="flex items-center gap-2 text-white/90 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary rounded-md px-1"
                  >
                    <X size={18} />
                    <span className="font-body text-sm">Close</span>
                  </button>
                  <p className="flex-1 text-center font-body text-sm text-white/70">
                    {lightboxIndex + 1} / {photos.length}
                  </p>
                  <div className="w-[60px]" aria-hidden="true" />
                </div>

                <div className="relative flex-1 min-h-0 flex items-center justify-center px-4 sm:px-16 overflow-hidden">
                  {lightboxIndex > 0 && (
                    <button
                      type="button"
                      onClick={() => goTo(lightboxIndex - 1)}
                      aria-label="Previous photo"
                      className="hidden sm:flex absolute left-4 z-10 rounded-full bg-white text-[#111] p-2 shadow-lifted hover:scale-105 transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                    >
                      <ChevronLeft size={20} />
                    </button>
                  )}

                  <AnimatePresence initial={false} custom={direction} mode="popLayout">
                    <m.div
                      key={lightboxIndex}
                      custom={direction}
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.25 }}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.7}
                      onDragEnd={handleDragEnd}
                      className="absolute inset-0 flex flex-col items-center justify-center px-4"
                    >
                      <img
                        src={lightboxPhoto.src}
                        alt={lightboxPhoto.alt}
                        className="max-h-[70vh] sm:max-h-[80vh] max-w-full object-contain"
                      />
                      {lightboxPhoto.caption && (
                        <p className="font-body text-sm text-white/70 mt-3 text-center px-4">
                          {lightboxPhoto.caption}
                        </p>
                      )}
                    </m.div>
                  </AnimatePresence>

                  {lightboxIndex < photos.length - 1 && (
                    <button
                      type="button"
                      onClick={() => goTo(lightboxIndex + 1)}
                      aria-label="Next photo"
                      className="hidden sm:flex absolute right-4 z-10 rounded-full bg-white text-[#111] p-2 shadow-lifted hover:scale-105 transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                    >
                      <ChevronRight size={20} />
                    </button>
                  )}
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </m.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default PhotoGallery;
