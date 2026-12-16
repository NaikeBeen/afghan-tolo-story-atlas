import { degrees, PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import logoUrl from "@/assets/afghan-tolo-logo.png";
import { categories, countries, getManufacturer } from "@/data/catalog";
import type { Product } from "@/data/types";

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 48;

/** WinAnsi fonts cannot draw Dari or Pashto, so the catalog stays in English. */
const latin = (text: string) => text.normalize("NFKD").replace(/[^\x20-\x7E]/g, " ").replace(/\s+/g, " ").trim();

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const words = latin(text).split(" ").filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(next, size) > width) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.length > 0 ? lines : [];
}

async function loadBytes(url: string | undefined): Promise<Uint8Array | null> {
  if (!url) return null;
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    return new Uint8Array(await response.arrayBuffer());
  } catch {
    return null;
  }
}

async function embed(pdf: PDFDocument, bytes: Uint8Array | null): Promise<PDFImage | null> {
  if (!bytes || bytes.length < 8) return null;
  try {
    const png = bytes[0] === 0x89 && bytes[1] === 0x50;
    return png ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
  } catch {
    return null;
  }
}

function drawLines(page: PDFPage, lines: string[], x: number, y: number, font: PDFFont, size: number, color = rgb(0.12, 0.16, 0.22)): number {
  let cursor = y;
  for (const line of lines) {
    page.drawText(line, { x, y: cursor, size, font, color });
    cursor -= size + 4;
  }
  return cursor;
}

export async function buildCatalogPdf(items: Product[]): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const logo = await embed(pdf, await loadBytes(logoUrl));
  const ink = rgb(0.08, 0.12, 0.2);
  const muted = rgb(0.33, 0.38, 0.45);
  const brand = rgb(0.9, 0.42, 0.08);

  const cover = pdf.addPage([PAGE_W, PAGE_H]);
  if (logo) {
    const scale = 88 / logo.height;
    cover.drawImage(logo, { x: MARGIN, y: PAGE_H - MARGIN - logo.height * scale, width: logo.width * scale, height: logo.height * scale });
  }
  cover.drawText("Afghan Tolo Trading Company", { x: MARGIN, y: 620, size: 14, font: bold, color: brand });
  cover.drawText("Product Catalog", { x: MARGIN, y: 560, size: 36, font: bold, color: ink });
  drawLines(cover, wrap("Medicines imported, supplied and distributed in Afghanistan since 2004.", font, 13, 420), MARGIN, 520, font, 13, muted);
  cover.drawText(`${items.length} published product${items.length === 1 ? "" : "s"}`, { x: MARGIN, y: 450, size: 12, font: bold, color: ink });
  cover.drawText(`Prepared ${new Date().toISOString().slice(0, 10)}  |  English`, { x: MARGIN, y: 428, size: 11, font, color: muted });
  drawLines(
    cover,
    wrap("Prices, stock and registration details are included only where the company has confirmed them. This catalog is not prescribing information.", font, 11, 460),
    MARGIN,
    120,
    font,
    11,
    muted,
  );

  let page = pdf.addPage([PAGE_W, PAGE_H]);
  let y = PAGE_H - MARGIN;

  const freshPage = () => {
    page = pdf.addPage([PAGE_W, PAGE_H]);
    y = PAGE_H - MARGIN;
  };
  const need = (height: number) => {
    if (y - height < MARGIN) freshPage();
  };

  const used = categories.filter((category) => items.some((item) => item.category === category.id));
  for (const category of used) {
    need(40);
    page.drawText(latin(category.name.en), { x: MARGIN, y, size: 16, font: bold, color: brand });
    y -= 28;
    for (const product of items.filter((item) => item.category === category.id)) {
      const maker = getManufacturer(product.manufacturerId);
      const facts = [
        `Generic: ${product.generic}`,
        `Brand: ${product.brand}`,
        `Manufacturer: ${maker?.legalName ?? maker?.name ?? ""}`,
        `Country of origin: ${maker ? countries[maker.country].en : ""}`,
        `Strength: ${product.strength}`,
        `Dosage form: ${product.formLabel.en}`,
        `Packaging: ${product.packaging.en}`,
        `Active ingredient: ${product.activeIngredients.join(", ")}`,
        `Product code: ${product.code}`,
        ...(product.registration ? [`Registration: ${product.registration}`] : []),
        ...(product.storage?.en ? [`Storage: ${product.storage.en}`] : []),
      ];
      const image = await embed(pdf, await loadBytes(product.image));
      const textWidth = image ? 360 : 500;
      const lines = [
        ...wrap(product.name, bold, 13, textWidth),
        ...facts.flatMap((fact) => wrap(fact, font, 10, textWidth)),
        ...wrap(product.description.en, font, 10, textWidth),
      ];
      const block = Math.max(image ? 88 : 0, lines.length * 14) + 18;
      need(block);
      const top = y;
      if (image) {
        const box = 78;
        const scale = Math.min(box / image.width, box / image.height);
        page.drawImage(image, { x: PAGE_W - MARGIN - image.width * scale, y: top - image.height * scale, width: image.width * scale, height: image.height * scale });
      }
      y = drawLines(page, lines, MARGIN, top, font, 10, ink);
      y -= 16;
    }
    y -= 8;
  }

  return pdf.save();
}

/** A layout sample. It is not a licence, certificate, or government document. */
export async function buildSampleDocumentPdf(): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const page = pdf.addPage([PAGE_W, PAGE_H]);
  page.drawText("SAMPLE — NOT AN OFFICIAL DOCUMENT", {
    x: 70,
    y: 430,
    size: 22,
    font: bold,
    color: rgb(0.75, 0.22, 0.12),
    rotate: degrees(32),
    opacity: 0.45,
  });
  page.drawText("Sample document", { x: MARGIN, y: 740, size: 28, font: bold, color: rgb(0.08, 0.12, 0.2) });
  page.drawText("Demonstration only", { x: MARGIN, y: 708, size: 14, font: bold, color: rgb(0.9, 0.42, 0.08) });
  const body = wrap(
    "This file shows how a company document will be presented on the Afghan Tolo Trading Company website. It is not a business licence, certificate, authorization, or any other official record. No licence number, stamp, or signature is shown because the company has not supplied the original document. Replace this sample from the management panel when the original file is approved.",
    font,
    12,
    500,
  );
  drawLines(page, body, MARGIN, 660, font, 12);
  page.drawText("Afghan Tolo Trading Company", { x: MARGIN, y: 80, size: 11, font, color: rgb(0.33, 0.38, 0.45) });
  return pdf.save();
}

export function openPdf(bytes: Uint8Array, filename: string, download: boolean) {
  const blob = new Blob([Uint8Array.from(bytes)], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  if (download) {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
  } else {
    window.open(url, "_blank", "noopener");
  }
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
