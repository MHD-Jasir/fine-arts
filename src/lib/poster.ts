import type { TemplateField } from "./api/types.ts";

export function wrapLines(
  text: string,
  maxWidth: number,
  measure: (line: string) => number,
): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let current = "";
    for (const word of words) {
      const next = current ? `${current} ${word}` : word;
      if (measure(next) <= maxWidth) {
        current = next;
        continue;
      }
      if (current) lines.push(current);
      current = breakWord(word, maxWidth, measure).join("\n");
      if (current.includes("\n")) {
        const pieces = current.split("\n");
        lines.push(...pieces.slice(0, -1));
        current = pieces.at(-1) ?? "";
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function breakWord(word: string, maxWidth: number, measure: (line: string) => number) {
  if (measure(word) <= maxWidth) return [word];
  const pieces: string[] = [];
  let chunk = "";
  for (const char of word) {
    const next = chunk + char;
    if (chunk && measure(next) > maxWidth) {
      pieces.push(chunk);
      chunk = char;
    } else {
      chunk = next;
    }
  }
  if (chunk) pieces.push(chunk);
  return pieces;
}

export function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("The result template image could not be loaded."));
    image.src = url;
  });
}

export async function renderPoster(
  imageUrl: string,
  width: number,
  height: number,
  fields: TemplateField[],
  values: Record<TemplateField["key"], string>,
) {
  const image = await loadImage(imageUrl);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser cannot draw the result poster.");
  context.drawImage(image, 0, 0, width, height);
  for (const field of fields) {
    const text = values[field.key]?.trim();
    if (!text) continue;
    context.fillStyle = field.color;
    context.font = `${field.fontWeight} ${field.fontSize}px ${field.fontFamily}`;
    context.textAlign = field.align;
    context.textBaseline = "top";
    const lines = wrapLines(text, field.maxWidth, (line) => context.measureText(line).width);
    const anchor =
      field.align === "center"
        ? field.x + field.maxWidth / 2
        : field.align === "right"
          ? field.x + field.maxWidth
          : field.x;
    lines.forEach((line, index) => {
      context.fillText(line, anchor, field.y + index * field.fontSize * field.lineHeight);
    });
  }
  return canvas;
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string) {
  const url = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
}
