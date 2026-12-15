import { useEffect, useState } from "react";
import QRCode from "qrcode";

interface QrCodeSvgProps {
  value: string;
  size?: number;
  margin?: number;
  className?: string;
}

export function QrCodeSvg({
  value,
  size,
  margin = 4,
  className = "",
}: QrCodeSvgProps) {
  const [svgMarkup, setSvgMarkup] = useState<string>("");

  useEffect(() => {
    let active = true;
    if (!value) return;
    QRCode.toString(value, {
      type: "svg",
      margin,
      color: {
        dark: "#0B0F0A",
        light: "#FFFFFF",
      },
    })
      .then((svg) => {
        if (active) setSvgMarkup(svg);
      })
      .catch(() => {
        if (active) setSvgMarkup("");
      });
    return () => {
      active = false;
    };
  }, [margin, value]);

  const explicitWidth = typeof size === "number" ? size : undefined;

  if (!svgMarkup) {
    return (
      <div
        className={`flex aspect-square max-w-full items-center justify-center rounded-xl border bg-white text-xs text-neutral-500 ${className}`}
        style={explicitWidth ? { width: explicitWidth, height: explicitWidth } : { width: 148, height: 148 }}
      >
        QR lädt…
      </div>
    );
  }

  return (
    <div
      role="img"
      className={`aspect-square max-w-full rounded-2xl bg-white p-2.5 shadow-sm [&_svg]:block [&_svg]:h-full [&_svg]:w-full ${className}`}
      style={explicitWidth ? { width: explicitWidth } : undefined}
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
      aria-label={`QR-Code für ${value}`}
    />
  );
}
