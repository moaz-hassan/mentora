/**
 * Pure Markdown inline & block parser for AI chatbot & study tutor responses.
 * Returns plain AST tokens so UI components only render JSX without regex logic.
 */

const INLINE_TOKEN_REGEX =
  /(\[([^\]]+)\]\(((?:\/|https?:\/\/)[^\s)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|(?:^|\s)(\/(?:courses|help|about|become-instructor|profile|enrollments|login|sign-up|dashboard(?:\/[a-z0-9\-/]+)?)\b))/g;

/**
 * Parses a single line of text into inline tokens:
 * { type: "text" | "link" | "bold" | "code", value, href?, prefix? }
 */
export function parseInlineMarkdown(line = "") {
  const text = String(line || "");
  const tokens = [];
  let lastIndex = 0;
  let match;

  INLINE_TOKEN_REGEX.lastIndex = 0;
  while ((match = INLINE_TOKEN_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }

    if (match[2] && match[3]) {
      tokens.push({
        type: "link",
        value: match[2],
        href: match[3],
        external: match[3].startsWith("http"),
      });
    } else if (match[4]) {
      tokens.push({ type: "bold", value: match[4] });
    } else if (match[5]) {
      tokens.push({ type: "code", value: match[5] });
    } else if (match[6]) {
      const fullMatch = match[0];
      const route = match[6];
      const leading = fullMatch.slice(0, fullMatch.indexOf(route));
      if (leading) tokens.push({ type: "text", value: leading });
      tokens.push({
        type: "link",
        value: route,
        href: route,
        external: false,
      });
    }

    lastIndex = INLINE_TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: "text", value: text.slice(lastIndex) });
  }

  return tokens;
}

/**
 * Parses multi-line markdown text into block descriptors:
 * { type: "spacer" | "h2" | "h3" | "bullet" | "numbered" | "paragraph", prefix?, tokens }
 */
export function parseMarkdownBlocks(content = "") {
  return String(content || "")
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return { type: "spacer", tokens: [] };

      if (trimmed.startsWith("### ")) {
        return { type: "h3", tokens: parseInlineMarkdown(trimmed.slice(4)) };
      }
      if (trimmed.startsWith("## ")) {
        return { type: "h2", tokens: parseInlineMarkdown(trimmed.slice(3)) };
      }
      if (/^[-*•]\s+/.test(trimmed)) {
        return {
          type: "bullet",
          tokens: parseInlineMarkdown(trimmed.replace(/^[-*•]\s+/, "")),
        };
      }
      const numMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
      if (numMatch) {
        return {
          type: "numbered",
          prefix: numMatch[1],
          tokens: parseInlineMarkdown(numMatch[2]),
        };
      }
      return { type: "paragraph", tokens: parseInlineMarkdown(line) };
    });
}
