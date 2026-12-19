"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

/** On a laptop: a QR code that opens a demo on the visitor's phone, where it looks best. Hidden on phones. */
export default function QrToPhone({ path = "/demo/divine-love" }: { path?: string }) {
  const [svg, setSvg] = useState<string | null>(null);
  useEffect(() => {
    QRCode.toString(`${window.location.origin}${path}`, { type: "svg", margin: 1, color: { dark: "#2b0d12", light: "#ffffff" } })
      .then(setSvg)
      .catch(() => setSvg(null));
  }, [path]);
  return (
    <div className="s-qr">
      <div className="s-qr-code" aria-label="QR code to open the demo on your phone" role="img" dangerouslySetInnerHTML={svg ? { __html: svg } : undefined} />
      <div>
        <h3>On a laptop?</h3>
        <p>Scan with your phone camera to open the live demo where your guests will see it.</p>
      </div>
    </div>
  );
}
