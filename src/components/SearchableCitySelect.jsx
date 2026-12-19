import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  MapPin,
  Plus,
  Search,
  X
} from "lucide-react";
import { useCities } from "../context/CityContext";

export function SearchableCitySelect({
  id,
  value = "",
  onChange,
  onBlur,
  placeholder = "Select city...",
  error = null,
  isValid = false,
  disabled = false,
  required = false,
  allowAllOption = false,
  allOptionLabel = "All Cities",
  allOptionValue = "all",
  compact = false,
  ariaLabel = "Select city",
  className = ""
}) {
  const { cities, addCity } = useCities();
  const generatedId = useId();
  const triggerId = id || `city-select-${generatedId}`;
  const listboxId = `city-listbox-${generatedId}`;

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCityInput, setNewCityInput] = useState("");
  const [addError, setAddError] = useState(null);
  const [addNotice, setAddNotice] = useState(null);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 280, maxHeight: 280, openUp: false });

  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const searchInputRef = useRef(null);
  const addInputRef = useRef(null);
  const optionRefs = useRef([]);

  const options = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = [];
    if (allowAllOption && (!q || allOptionLabel.toLowerCase().includes(q))) {
      list.push({
        name: allOptionValue,
        displayName: allOptionLabel,
        state: "Directory filter",
        isAll: true,
        isCustom: false
      });
    }
    for (const c of cities) {
      if (
        !q ||
        c.name.toLowerCase().includes(q) ||
        (c.state && c.state.toLowerCase().includes(q))
      ) {
        list.push({
          name: c.name,
          displayName: c.name,
          state: c.state,
          isAll: false,
          isCustom: c.isCustom
        });
      }
    }
    return list;
  }, [allowAllOption, allOptionLabel, allOptionValue, cities, searchQuery]);

  const updateMenuPosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const viewportH = window.innerHeight;
    const viewportW = window.innerWidth;
    const spaceBelow = viewportH - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUp = spaceBelow < 230 && spaceAbove > spaceBelow;
    const availableSpace = openUp ? spaceAbove : spaceBelow;
    const maxHeight = Math.max(180, Math.min(300, availableSpace));

    const minWidth = Math.max(rect.width, 240);
    const width = Math.min(minWidth, viewportW - 24);
    const left = Math.max(12, Math.min(rect.left, viewportW - width - 12));

    setCoords({
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      left,
      width,
      maxHeight,
      openUp
    });
  }, []);

  const closeMenu = useCallback(
    (notifyBlur = false) => {
      setIsOpen(false);
      setSearchQuery("");
      setShowAddForm(false);
      setNewCityInput("");
      setAddError(null);
      if (notifyBlur && onBlur) {
        onBlur();
      }
    },
    [onBlur]
  );

  const openMenu = useCallback(() => {
    if (disabled) return;
    updateMenuPosition();
    setIsOpen(true);
    setShowAddForm(false);
    setAddError(null);
    setAddNotice(null);
  }, [disabled, updateMenuPosition]);

  // Reposition on window resize or scroll while open
  useEffect(() => {
    if (!isOpen) return;
    updateMenuPosition();
    const handleSync = () => updateMenuPosition();
    window.addEventListener("resize", handleSync);
    window.addEventListener("scroll", handleSync, true);
    return () => {
      window.removeEventListener("resize", handleSync);
      window.removeEventListener("scroll", handleSync, true);
    };
  }, [isOpen, updateMenuPosition]);

  // Focus search input when menu opens
  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      if (showAddForm) {
        addInputRef.current?.focus();
      } else {
        searchInputRef.current?.focus();
      }
    }, 20);
    return () => window.clearTimeout(timer);
  }, [isOpen, showAddForm]);

  // Keep highlightedIndex valid
  useEffect(() => {
    if (!isOpen) return;
    const selectedIdx = options.findIndex(
      (opt) => opt.name.toLowerCase() === String(value ?? "").trim().toLowerCase()
    );
    setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : 0);
  }, [isOpen, options.length, searchQuery]);

  // Scroll active option into view
  useEffect(() => {
    if (!isOpen || highlightedIndex < 0) return;
    const node = optionRefs.current[highlightedIndex];
    if (node && typeof node.scrollIntoView === "function") {
      node.scrollIntoView({ block: "nearest" });
    }
  }, [highlightedIndex, isOpen]);

  // Outside click detection
  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e) => {
      const target = e.target;
      if (
        containerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      closeMenu(true);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    const handleCaptureEscape = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeMenu(true);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleCaptureEscape, true);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      window.removeEventListener("keydown", handleCaptureEscape, true);
    };
  }, [closeMenu, isOpen]);

  const selectCity = (cityName) => {
    onChange(cityName);
    closeMenu(true);
    triggerRef.current?.focus();
  };

  const handleOpenAddForm = () => {
    setShowAddForm(true);
    setNewCityInput(searchQuery.trim());
    setAddError(null);
  };

  const handleConfirmAddCity = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const result = addCity(newCityInput);
    if (!result.ok) {
      setAddError(result.error);
      return;
    }
    setAddNotice(`"${result.city}" added locally for this browser.`);
    onChange(result.city);
    closeMenu(true);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (disabled) return;
    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      closeMenu(true);
      triggerRef.current?.focus();
      return;
    }

    if (showAddForm) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (options.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % options.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (options.length > 0) {
        setHighlightedIndex((prev) => (prev - 1 + options.length) % options.length);
      }
    } else if (e.key === "Home") {
      e.preventDefault();
      setHighlightedIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      if (options.length > 0) {
        setHighlightedIndex(options.length - 1);
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (options[highlightedIndex]) {
        selectCity(options[highlightedIndex].name);
      } else if (searchQuery.trim()) {
        handleOpenAddForm();
      }
    }
  };

  const displayLabel = useMemo(() => {
    if (allowAllOption && value === allOptionValue) {
      return allOptionLabel;
    }
    return value ? String(value) : "";
  }, [allOptionLabel, allOptionValue, allowAllOption, value]);

  const borderClass = error
    ? "border-red-500 focus:border-red-500"
    : isValid
      ? "border-emerald-500/70 focus:border-emerald-500"
      : isOpen
        ? "border-[#e60000]"
        : "border-[#1e2533] focus:border-[#e60000]";

  const heightClass = compact ? "h-10" : "h-11";

  const dropdownPortal =
    isOpen && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={menuRef}
            onKeyDown={handleKeyDown}
            style={{
              position: "fixed",
              top: coords.openUp ? "auto" : `${coords.top}px`,
              bottom: coords.openUp ? `${window.innerHeight - coords.top}px` : "auto",
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              zIndex: 90
            }}
            className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-strong)] shadow-2xl overflow-hidden text-[var(--text-main)]"
          >
            {/* Search bar inside dropdown */}
            <div className="p-2 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]">
              <div className="relative">
                <Search
                  className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowAddForm(false);
                    setAddError(null);
                  }}
                  placeholder="Search city or state..."
                  aria-label="Search city"
                  className="w-full h-9 pl-8 pr-7 rounded-lg bg-[var(--bg-main)] border border-[var(--border-color)] focus:border-[#e60000] text-xs text-[var(--text-main)] placeholder-[var(--text-secondary)] outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear city search"
                    onClick={() => {
                      setSearchQuery("");
                      searchInputRef.current?.focus();
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-main)] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Matching Cities List */}
            {!showAddForm ? (
              <div
                id={listboxId}
                role="listbox"
                aria-label={ariaLabel}
                style={{ maxHeight: `${Math.max(140, coords.maxHeight - 96)}px` }}
                className="overflow-y-auto py-1"
              >
                {options.length > 0 ? (
                  options.map((opt, index) => {
                    const isSelected =
                      String(value ?? "").trim().toLowerCase() ===
                      opt.name.trim().toLowerCase();
                    const isHighlighted = index === highlightedIndex;
                    return (
                      <button
                        key={opt.name}
                        ref={(el) => {
                          optionRefs.current[index] = el;
                        }}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => setHighlightedIndex(index)}
                        onClick={() => selectCity(opt.name)}
                        className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#e60000]/15 text-[#ff5252] font-bold"
                            : isHighlighted
                              ? "bg-[var(--bg-card-hover)] text-[var(--text-main)]"
                              : "text-[var(--text-main)] hover:bg-[var(--bg-card-hover)]"
                        }`}
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <MapPin
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isSelected ? "text-[#e60000]" : "text-[var(--text-secondary)]"
                            }`}
                            aria-hidden="true"
                          />
                          <span className="truncate font-semibold">{opt.displayName}</span>
                          {opt.state && (
                            <span className="text-[11px] text-[var(--text-secondary)] truncate">
                              · {opt.state}
                            </span>
                          )}
                        </div>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-[#e60000] shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })
                ) : (
                  <div className="px-3 py-4 text-center space-y-2.5">
                    <p className="text-xs font-semibold text-[var(--text-secondary)]">
                      No cities found matching &ldquo;{searchQuery.trim()}&rdquo;
                    </p>
                    <button
                      type="button"
                      onClick={handleOpenAddForm}
                      className="w-full h-9 px-3 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      Add City{searchQuery.trim() ? `: "${searchQuery.trim()}"` : ""}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Add New City inline panel */
              <div className="p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--text-main)]">
                    Add New City
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setAddError(null);
                    }}
                    className="text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-main)] cursor-pointer"
                  >
                    Back to list
                  </button>
                </div>
                <input
                  ref={addInputRef}
                  type="text"
                  value={newCityInput}
                  onChange={(e) => {
                    setNewCityInput(e.target.value);
                    if (addError) setAddError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleConfirmAddCity(e);
                    }
                  }}
                  placeholder="Enter city name (e.g. Ambala)"
                  aria-label="New city name"
                  className="w-full h-9 px-3 rounded-lg bg-[var(--bg-main)] border border-[var(--border-color)] focus:border-[#e60000] text-xs text-[var(--text-main)] outline-none"
                />
                {addError && (
                  <p className="text-[11px] text-red-400 flex items-center gap-1" role="alert">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{addError}</span>
                  </p>
                )}
                <p className="text-[10px] text-[var(--text-secondary)] leading-snug">
                  Saved locally in your browser so you can reuse it across forms (no server database connected).
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleConfirmAddCity}
                    className="flex-1 h-8 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Add &amp; Select
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setAddError(null);
                    }}
                    className="px-3 h-8 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-main)] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Footer quick Add City action when list has items */}
            {!showAddForm && options.length > 0 && (
              <div className="px-2.5 py-1.5 border-t border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between gap-2">
                <span className="text-[10px] text-[var(--text-secondary)]">
                  {cities.length} cities available
                </span>
                <button
                  type="button"
                  onClick={handleOpenAddForm}
                  className="text-[11px] font-bold text-[#ff5252] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" aria-hidden="true" />
                  Add City
                </button>
              </div>
            )}
          </div>,
          document.body
        )
      : null;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        aria-required={required}
        aria-invalid={Boolean(error)}
        aria-label={ariaLabel}
        onClick={() => (isOpen ? closeMenu(true) : openMenu())}
        onKeyDown={handleKeyDown}
        className={`w-full ${heightClass} pl-9 pr-9 rounded-lg bg-[#06080c] border ${borderClass} text-left text-sm outline-none flex items-center justify-between transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        <MapPin
          className="w-4 h-4 text-[#8b95a5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <span
          className={`truncate ${
            displayLabel ? "text-white" : "text-[#6b7280]"
          }`}
        >
          {displayLabel || placeholder}
        </span>
        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
          {isValid && !error && (
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
          )}
          <ChevronDown
            className={`w-4 h-4 text-[#8b95a5] transition-transform duration-150 ${
              isOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </span>
      </button>

      {addNotice && !error && (
        <p className="text-[11px] text-emerald-400 mt-1">{addNotice}</p>
      )}
      {dropdownPortal}
    </div>
  );
}
