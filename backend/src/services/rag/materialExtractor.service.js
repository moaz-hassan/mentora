import mammoth from "mammoth";

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB safety guard

/**
 * Strip VTT/SRT subtitle timestamps into clean continuous text.
 */
function stripSubtitles(raw = "") {
  return String(raw)
    .replace(/^WEBVTT.*$/gim, "")
    .replace(/^\d+\s*$/gm, "")
    .replace(/\d{2}:\d{2}:\d{2}[.,]\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}[.,]\d{3}.*$/gm, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Extract plain text from a remote LessonMaterial URL (PDF, DOCX, TXT, MD, CSV, VTT, SRT).
 */
export async function extractMaterialText({ url, fileType = "", filename = "" }) {
  if (!url || !/^https?:\/\//i.test(url)) {
    return "";
  }

  const ext = (
    filename.split(".").pop() ||
    fileType.split("/").pop() ||
    ""
  )
    .toLowerCase()
    .trim();

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch material (${res.status})`);
  }

  const arrayBuffer = await res.arrayBuffer();
  if (arrayBuffer.byteLength > MAX_FILE_BYTES) {
    throw new Error("Material exceeds 15MB extraction limit");
  }

  const buffer = Buffer.from(arrayBuffer);

  // PDF extraction
  if (ext === "pdf" || fileType.includes("pdf")) {
    const pdfParseModule = await import("pdf-parse");
    const PDFParse = pdfParseModule.PDFParse || pdfParseModule.default;
    if (typeof PDFParse === "function" && PDFParse.prototype?.getText) {
      const parser = new PDFParse({ data: buffer });
      const parsed = await parser.getText();
      return String(parsed?.text || "").trim();
    }
    if (typeof PDFParse === "function") {
      const parsed = await PDFParse(buffer);
      return String(parsed?.text || "").trim();
    }
    return "";
  }

  // DOCX extraction
  if (ext === "docx" || fileType.includes("wordprocessingml")) {
    const result = await mammoth.extractRawText({ buffer });
    return String(result?.value || "").trim();
  }

  // Subtitles (.vtt / .srt)
  if (ext === "vtt" || ext === "srt") {
    return stripSubtitles(buffer.toString("utf8"));
  }

  // Plain text / Markdown / CSV / JSON / Code
  if (
    ["txt", "md", "csv", "json", "js", "ts", "py", "html", "css"].includes(ext) ||
    fileType.startsWith("text/")
  ) {
    return buffer.toString("utf8").trim();
  }

  return "";
}

export default { extractMaterialText };
