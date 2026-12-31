/** A4 in points, the unit PDF pages are measured in. */
const A4 = { short: 595.28, long: 841.89 };

/**
 * A one-page A4 PDF holding a JPEG. Text is drawn by the browser into the picture, so Bangla and
 * Arabic join up as they do on screen, which PDF libraries do not manage.
 */
export function jpegToPdf(dataUrl: string, width: number, height: number): Blob {
  const jpeg = Uint8Array.from(atob(dataUrl.slice(dataUrl.indexOf(",") + 1)), (c) => c.charCodeAt(0));
  const landscape = width > height;
  const page = { w: landscape ? A4.long : A4.short, h: landscape ? A4.short : A4.long };
  const scale = Math.min(page.w / width, page.h / height);
  const draw = `q ${(width * scale).toFixed(2)} 0 0 ${(height * scale).toFixed(2)} ${((page.w - width * scale) / 2).toFixed(2)} ${(page.h - height * scale).toFixed(2)} cm /I Do Q`;

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const add = (part: string | Uint8Array) => {
    const bytes = typeof part === "string" ? encoder.encode(part) : part;
    chunks.push(bytes);
    length += bytes.length;
  };
  const object = (body: string, stream?: Uint8Array) => {
    offsets.push(length);
    add(`${offsets.length} 0 obj\n${body}\n`);
    if (stream) {
      add("stream\n");
      add(stream);
      add("\nendstream\n");
    }
    add("endobj\n");
  };

  add("%PDF-1.4\n");
  object("<< /Type /Catalog /Pages 2 0 R >>");
  object("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${page.w} ${page.h}] /Resources << /XObject << /I 5 0 R >> >> /Contents 4 0 R >>`);
  object(`<< /Length ${draw.length} >>`, encoder.encode(draw));
  object(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg);

  const xref = length;
  add(`xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n`);
  for (const offset of offsets) add(`${String(offset).padStart(10, "0")} 00000 n \n`);
  add(`trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(chunks as BlobPart[], { type: "application/pdf" });
}

/** Saves an element as a one-page PDF. */
export async function downloadElementPdf(element: HTMLElement, filename: string) {
  const { toJpeg } = await import("html-to-image");
  const ratio = 2;
  const width = element.scrollWidth;
  const height = element.scrollHeight;
  const image = await toJpeg(element, { pixelRatio: ratio, quality: 0.92, backgroundColor: "#ffffff", width, height });
  const url = URL.createObjectURL(jpegToPdf(image, width * ratio, height * ratio));
  try {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
  } finally {
    // After the click has been taken up.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
