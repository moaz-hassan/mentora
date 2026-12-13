/**
 * Heading-aware Markdown & plain-text chunker for clean semantic retrieval.
 * Keeps section headings attached to every chunk so context is never lost.
 */

export function chunkMarkdown(markdownText = "", { maxChars = 1400, overlapChars = 180 } = {}) {
  const clean = String(markdownText || "").replace(/\r\n/g, "\n").trim();
  if (!clean) return [];

  // Split by ## or ### headings while preserving the heading line
  const rawSections = clean.split(/(?=^#{1,3}\s+)/m).map((s) => s.trim()).filter(Boolean);
  const chunks = [];
  let docTitle = "";

  for (const section of rawSections) {
    const firstLine = section.split("\n")[0] || "";
    if (firstLine.startsWith("# ") && !docTitle) {
      docTitle = firstLine.replace(/^#\s+/, "").trim();
    }

    const prefixed =
      docTitle && !section.startsWith(`# ${docTitle}`)
        ? `[${docTitle}]\n${section}`
        : section;

    if (prefixed.length <= maxChars) {
      chunks.push(prefixed);
      continue;
    }

    // Sub-split long sections by paragraph or sentence boundary
    const paragraphs = section.split(/\n{2,}/).filter(Boolean);
    let buffer = docTitle ? `[${docTitle}]\n` : "";

    for (const para of paragraphs) {
      if ((buffer + "\n\n" + para).length <= maxChars) {
        buffer = buffer ? `${buffer}\n\n${para}` : para;
      } else {
        if (buffer.trim()) chunks.push(buffer.trim());
        const tail = buffer.slice(-overlapChars);
        buffer = `${docTitle ? `[${docTitle}]\n` : ""}${tail}\n\n${para}`.slice(0, maxChars);
      }
    }
    if (buffer.trim()) chunks.push(buffer.trim());
  }

  return chunks;
}

export default { chunkMarkdown };
