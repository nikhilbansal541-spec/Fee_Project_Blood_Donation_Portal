function SpotlightCard({
  children,
  className = "",
  onClick
}) {
  const handlePointerMove = (e) => {
    if (e.pointerType === "touch") return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onClick={onClick}
      className={`spotlight-card card-glow surface-3d ${className}`}
    >
      {children}
    </div>
  );
}

export { SpotlightCard };
