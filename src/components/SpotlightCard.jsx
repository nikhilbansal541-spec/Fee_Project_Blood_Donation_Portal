function SpotlightCard({
  children,
  className = "",
  onClick
}) {
  const handleMouseMove = (e) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);

    const activeTag = document.activeElement?.tagName;
    if (activeTag === "INPUT" || activeTag === "SELECT" || activeTag === "TEXTAREA") {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
      return;
    }

    const px = rect.width > 0 ? (x / rect.width) - 0.5 : 0;
    const py = rect.height > 0 ? (y / rect.height) - 0.5 : 0;
    const maxTilt = rect.width > 560 ? 1.4 : 4.5;
    const rx = (-py * maxTilt * 2).toFixed(2);
    const ry = (px * maxTilt * 2).toFixed(2);
    el.style.setProperty("--rx", `${rx}deg`);
    el.style.setProperty("--ry", `${ry}deg`);
  };

  const handleMouseLeave = (e) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`spotlight-card card-glow surface-3d ${className}`}
    >
      {children}
    </div>
  );
}

export { SpotlightCard };
