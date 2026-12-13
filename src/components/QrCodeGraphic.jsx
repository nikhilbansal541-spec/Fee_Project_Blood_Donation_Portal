import { useMemo } from "react";
import QRCode from "qrcode";
function QrCodeGraphic({
  value,
  size = 88,
  className = "",
  label = "Verification QR Code"
}) {
  const matrix = useMemo(() => {
    try {
      const qr = QRCode.create(value, { errorCorrectionLevel: "M" });
      const count = qr.modules.size;
      const cells = [];
      for (let r = 0; r < count; r += 1) {
        for (let c = 0; c < count; c += 1) {
          if (qr.modules.get(r, c)) {
            cells.push({ x: c, y: r });
          }
        }
      }
      return { count, cells };
    } catch {
      return { count: 21, cells: [] };
    }
  }, [value]);
  const quiet = 2;
  const viewBoxSize = matrix.count + quiet * 2;
  return <svg
    width={size}
    height={size}
    viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
    role="img"
    aria-label={label}
    className={`rounded-lg bg-white p-1 shrink-0 ${className}`}
  >
      <rect width={viewBoxSize} height={viewBoxSize} fill="#ffffff" />
      {matrix.cells.map((cell) => <rect
    key={`${cell.x}-${cell.y}`}
    x={cell.x + quiet}
    y={cell.y + quiet}
    width={1}
    height={1}
    fill="#06080c"
  />)}
    </svg>;
}
export {
  QrCodeGraphic
};
