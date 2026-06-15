import { Download } from "lucide-react";
import { useState } from "react";

export function ExportPDF({ targetId, filename }: { targetId: string; filename: string }) {
  const [busy, setBusy] = useState(false);
  async function onClick() {
    setBusy(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const node = document.getElementById(targetId);
      if (!node) return;
      const bg = getComputedStyle(document.body).backgroundColor || "#ffffff";
      const canvas = await html2canvas(node, {
        backgroundColor: bg,
        scale: 2,
        useCORS: true,
        logging: false,
        windowWidth: node.scrollWidth,
      });
      const img = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "p", unit: "pt", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const imgW = pageW - 40;
      const imgH = (canvas.height / canvas.width) * imgW;
      if (imgH <= pageH - 40) {
        pdf.addImage(img, "PNG", 20, 20, imgW, imgH);
      } else {
        const pxPerPt = canvas.width / imgW;
        const sliceHeightPx = (pageH - 40) * pxPerPt;
        let yPx = 0;
        let first = true;
        while (yPx < canvas.height) {
          const slice = document.createElement("canvas");
          slice.width = canvas.width;
          slice.height = Math.min(sliceHeightPx, canvas.height - yPx);
          const ctx = slice.getContext("2d")!;
          ctx.drawImage(canvas, 0, yPx, canvas.width, slice.height, 0, 0, canvas.width, slice.height);
          const sliceData = slice.toDataURL("image/png");
          if (!first) pdf.addPage();
          first = false;
          pdf.addImage(sliceData, "PNG", 20, 20, imgW, slice.height / pxPerPt);
          yPx += sliceHeightPx;
        }
      }
      pdf.save(filename);
    } finally {
      setBusy(false);
    }
  }
  return (
    <button
      onClick={onClick}
      disabled={busy}
      className="pow-no-print inline-flex items-center gap-2 rounded-[var(--radius)] bg-primary px-3 py-2 text-xs font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
    >
      <Download className="h-3.5 w-3.5" />
      {busy ? "Generating…" : "Download PDF"}
    </button>
  );
}