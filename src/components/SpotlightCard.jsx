function SpotlightCard({
  children,
  className = "",
  onClick
}) {
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--mx", `${x}px`);
    e.currentTarget.style.setProperty("--my", `${y}px`);
  };
  return <div
    onMouseMove={handleMouseMove}
    onClick={onClick}
    className={`spotlight-card card-glow ${className}`}
  >
      {children}
    </div>;
}
export {
  SpotlightCard
};
