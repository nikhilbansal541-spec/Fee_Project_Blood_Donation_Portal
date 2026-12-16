import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, HeartPulse, ImagePlus, Upload, X } from "lucide-react";
import { DONATION_GALLERY_IMAGES } from "../data/managementData";
import { sanitizeText } from "../utils/security";
import { SpotlightCard } from "./SpotlightCard";

const GALLERY_CATEGORIES = [
  "All",
  "Donation Camps",
  "Screening Lab",
  "Cold Storage",
  "Emergency Dispatch",
  "Community"
];

function preloadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(src);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function DonationGallerySection({
  photos = DONATION_GALLERY_IMAGES,
  onAddPhoto,
  standalone = false
}) {
  const [category, setCategory] = useState("All");
  const [activeIndex, setActiveIndex] = useState(null);
  const [isPreloading, setIsPreloading] = useState(false);
  const [failedIds, setFailedIds] = useState({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Donation Camps");
  const [newLocation, setNewLocation] = useState("Chandigarh");
  const [newCaption, setNewCaption] = useState("");
  const [newDataUrl, setNewDataUrl] = useState("");
  const [uploadError, setUploadError] = useState("");
  const closeButtonRef = useRef(null);

  const visibleImages =
    category === "All" ? photos : photos.filter((item) => item.category === category);

  useEffect(() => {
    if (activeIndex === null) return undefined;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setActiveIndex(null);
      } else if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % visibleImages.length
        );
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + visibleImages.length) % visibleImages.length
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, visibleImages.length]);

  const handleOpenLightbox = async (index, src) => {
    setActiveIndex(index);
    setIsPreloading(true);
    try {
      await preloadImage(src);
    } catch {
      // Fallback UI handles broken image states cleanly
    } finally {
      setIsPreloading(false);
    }
  };

  const handleFileChange = (e) => {
    setUploadError("");
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setUploadError("Please select a PNG, JPG, or WEBP photo.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setUploadError("Image size must be 3 MB or smaller.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setNewDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreatePhoto = (e) => {
    e.preventDefault();
    if (!newDataUrl || !newTitle.trim() || !onAddPhoto) {
      setUploadError("Please upload an image and enter a photo title.");
      return;
    }
    onAddPhoto({
      title: sanitizeText(newTitle, 70),
      category: newCategory,
      location: sanitizeText(newLocation, 60) || "Chandigarh",
      caption:
        sanitizeText(newCaption, 180) ||
        "Verified community donation drive and field care moment.",
      src: newDataUrl,
      alt: sanitizeText(newTitle, 70)
    });
    setNewTitle("");
    setNewCaption("");
    setNewDataUrl("");
    setUploadError("");
    setShowAddForm(false);
    setCategory("All");
  };

  const activeItem = activeIndex !== null ? visibleImages[activeIndex] ?? null : null;

  return (
    <section
      id="gallery-section"
      aria-label="Donation camps and clinical gallery"
      className="space-y-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1">
            Field Operations &amp; Care · {photos.length} Photos
          </p>
          <h2
            className={`${
              standalone ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
            } font-extrabold text-white`}
          >
            Inside Our Camps, Screening Labs &amp; Volunteer Drives
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onAddPhoto && (
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="h-9 px-3.5 rounded-lg bg-[#12161f] hover:bg-[#181d29] border border-[#1e2533] hover:border-[#e60000]/60 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
              {showAddForm ? "Close Form" : "+ Add Photo"}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1 bg-[#12161f] border border-[#1e2533] p-1 rounded-xl w-fit max-w-full">
        {GALLERY_CATEGORIES.map((tab) => {
          const active = category === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setCategory(tab);
                setActiveIndex(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active ? "bg-[#e60000] text-white" : "text-[#9ca3af] hover:text-white"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {showAddForm && onAddPhoto && (
        <form
          onSubmit={handleCreatePhoto}
          className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Photo Title (e.g. Weekend Camp Setup)"
              className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              aria-label="Gallery Category"
              className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
            >
              {GALLERY_CATEGORIES.filter((c) => c !== "All").map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              placeholder="Location / Center"
              className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
            <input
              type="text"
              value={newCaption}
              onChange={(e) => setNewCaption(e.target.value)}
              placeholder="Short caption describing this donation moment..."
              className="sm:col-span-2 h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
            />
            <label className="h-10 px-3 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
              {newDataUrl ? "Photo Ready" : "Select Photo"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            <button
              type="submit"
              className="btn-sheen h-10 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold cursor-pointer"
            >
              Add to Gallery
            </button>
          </div>
          {uploadError && <p className="text-xs text-red-400">{uploadError}</p>}
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {visibleImages.map((item, idx) => {
          const isFailed = Boolean(failedIds[item.id]);
          return (
            <SpotlightCard
              key={item.id}
              className="bg-[#12161f] border border-[#1e2533] hover:border-[#e60000]/55 rounded-2xl overflow-hidden flex flex-col justify-between group"
            >
              <button
                type="button"
                onClick={() => handleOpenLightbox(idx, item.src)}
                className="text-left w-full flex-1 flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e60000]"
              >
                <div className="on-dark relative w-full aspect-[4/3] overflow-hidden bg-[#090c12]">
                  {isFailed ? (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#181d29] to-[#090c12] p-4 text-center">
                      <HeartPulse className="w-7 h-7 text-[#ff5252]" aria-hidden="true" />
                      <span className="text-xs font-bold text-white">{item.title}</span>
                    </div>
                  ) : (
                    <img
                      src={item.src}
                      alt={item.alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() =>
                        setFailedIds((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-80 group-hover:opacity-65 transition-opacity"
                  />
                  <span className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-[#090c12]/80 border border-white/15 text-white flex items-center justify-center opacity-90 group-hover:bg-[#e60000] transition-colors">
                    <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>

                <div className="p-4 space-y-1.5 flex-1">
                  <p className="text-[11px] font-semibold text-[#ff5252] truncate">
                    {item.category} · {item.location}
                  </p>
                  <h3 className="text-sm font-bold text-white">{item.title}</h3>
                  <p className="text-xs text-[#9ca3af] leading-relaxed line-clamp-2">
                    {item.caption}
                  </p>
                </div>
              </button>
            </SpotlightCard>
          );
        })}
      </div>

      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-[#12161f] border border-[#1e2533] rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#1e2533]">
              <div>
                <h3 className="text-sm font-extrabold text-white">{activeItem.title}</h3>
                <p className="text-xs text-[#8b95a5]">
                  {activeItem.category} · {activeItem.location}
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close photo preview"
                className="w-9 h-9 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="on-dark relative bg-[#06080c] aspect-[4/3] w-full overflow-hidden">
              {failedIds[activeItem.id] ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-center p-6">
                  <HeartPulse className="w-10 h-10 text-[#ff5252]" aria-hidden="true" />
                  <p className="text-sm font-bold text-white">{activeItem.title}</p>
                </div>
              ) : (
                <img
                  src={activeItem.src}
                  alt={activeItem.alt}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover transition-opacity duration-200 ${
                    isPreloading ? "opacity-75" : "opacity-100"
                  }`}
                />
              )}

              {visibleImages.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex - 1 + visibleImages.length) % visibleImages.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 hover:bg-[#e60000] border border-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() =>
                      setActiveIndex((activeIndex + 1) % visibleImages.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 hover:bg-[#e60000] border border-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="px-5 py-3.5 bg-[#090c12] flex items-center justify-between gap-3">
              <p className="text-xs text-[#d1d5db] leading-relaxed">{activeItem.caption}</p>
              <span className="font-mono-tabular text-xs font-bold text-[#ff5252] shrink-0">
                {activeIndex + 1} / {visibleImages.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export { DonationGallerySection };
