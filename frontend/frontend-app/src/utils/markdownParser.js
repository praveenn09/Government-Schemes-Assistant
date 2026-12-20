/**
 * Lightweight, safe Markdown block and inline parser for chat responses.
 * Supports headings, GFM tables, ordered/unordered lists (including nested),
 * blockquotes, horizontal rules, code blocks, bold, italic, inline code, and safe links.
 */

const HEADING_RE = /^(#{1,4})\s+(.+)$/;
const HR_RE = /^(-{3,}|\*{3,}|_{3,})$/;
const FENCE_RE = /^```([\w-]*)\s*$/;
const UL_RE = /^(\s*)[-*+]\s+(.*)$/;
const OL_RE = /^(\s*)\d+\.\s+(.*)$/;
const BLOCKQUOTE_RE = /^>\s?(.*)$/;
const TABLE_SEP_CELL_RE = /^:?-{1,}:?$/;
const SAFE_URL_RE = /^(https?:\/\/|mailto:)/i;

function splitTableRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|") && !trimmed.endsWith("\\|")) {
    trimmed = trimmed.slice(0, -1);
  }

  const cells = [];
  let current = "";
  for (let i = 0; i < trimmed.length; i += 1) {
    if (trimmed[i] === "\\" && trimmed[i + 1] === "|") {
      current += "|";
      i += 1;
    } else if (trimmed[i] === "|") {
      cells.push(current.trim());
      current = "";
    } else {
      current += trimmed[i];
    }
  }
  cells.push(current.trim());
  return cells;
}

function isTableSeparator(line, expectedColumns) {
  if (!line || !line.includes("|")) return false;
  const cells = splitTableRow(line);
  if (cells.length === 0) return false;
  if (expectedColumns && cells.length !== expectedColumns) return false;
  return cells.every((cell) => TABLE_SEP_CELL_RE.test(cell));
}

function getTableAlignments(line) {
  return splitTableRow(line).map((cell) => {
    const left = cell.startsWith(":");
    const right = cell.endsWith(":");
    if (left && right) return "center";
    if (right) return "right";
    return "left";
  });
}

function isTableStart(lines, index) {
  if (index + 1 >= lines.length) return false;
  const headerLine = lines[index];
  const sepLine = lines[index + 1];
  if (!headerLine.includes("|")) return false;
  const headerCells = splitTableRow(headerLine);
  return headerCells.length >= 2 && isTableSeparator(sepLine, headerCells.length);
}

function isBlockStart(lines, index) {
  const line = lines[index];
  const trimmed = line.trim();
  if (!trimmed) return true;
  if (FENCE_RE.test(trimmed)) return true;
  if (HEADING_RE.test(trimmed)) return true;
  if (HR_RE.test(trimmed)) return true;
  if (BLOCKQUOTE_RE.test(trimmed)) return true;
  if (UL_RE.test(line) || OL_RE.test(line)) return true;
  if (isTableStart(lines, index)) return true;
  return false;
}

function parseList(lines, startIndex) {
  const firstLine = lines[startIndex];
  const firstUl = UL_RE.exec(firstLine);
  const firstOl = OL_RE.exec(firstLine);
  const ordered = Boolean(firstOl);
  const baseIndent = (firstUl || firstOl)[1].length;

  const items = [];
  let i = startIndex;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      // Allow single blank line only if list continues at same or deeper indent
      if (i + 1 < lines.length) {
        const nextUl = UL_RE.exec(lines[i + 1]);
        const nextOl = OL_RE.exec(lines[i + 1]);
        const nextMatch = ordered ? nextOl : nextUl;
        if (nextMatch && nextMatch[1].length >= baseIndent) {
          i += 1;
          continue;
        }
      }
      break;
    }

    const ulMatch = UL_RE.exec(line);
    const olMatch = OL_RE.exec(line);
    const match = ulMatch || olMatch;

    if (match) {
      const indent = match[1].length;
      const itemOrdered = Boolean(olMatch);

      if (indent < baseIndent) break;

      if (indent > baseIndent) {
        const nested = parseList(lines, i);
        if (items.length > 0) {
          items[items.length - 1].children.push(nested.block);
        } else {
          items.push({ text: "", children: [nested.block] });
        }
        i = nested.nextIndex;
        continue;
      }

      if (itemOrdered !== ordered) break;

      items.push({ text: match[2].trim(), children: [] });
      i += 1;
      continue;
    }

    // Continuation line for the previous item
    if (items.length > 0 && !isBlockStart(lines, i)) {
      const prev = items[items.length - 1];
      prev.text = prev.text ? `${prev.text} ${line.trim()}` : line.trim();
      i += 1;
      continue;
    }

    break;
  }

  return {
    block: { type: ordered ? "ol" : "ul", items },
    nextIndex: i,
  };
}

export function parseMarkdownBlocks(markdown) {
  if (!markdown) return [];
  const normalized = markdown.replace(/\r\n?/g, "\n");
  const lines = normalized.split("\n");
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    const fenceMatch = FENCE_RE.exec(trimmed);
    if (fenceMatch) {
      const lang = fenceMatch[1] || "";
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push({ type: "code", lang, content: codeLines.join("\n") });
      continue;
    }

    // Heading
    const headingMatch = HEADING_RE.exec(trimmed);
    if (headingMatch) {
      blocks.push({
        type: "heading",
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
      });
      i += 1;
      continue;
    }

    // Horizontal rule
    if (HR_RE.test(trimmed)) {
      blocks.push({ type: "hr" });
      i += 1;
      continue;
    }

    // GFM Table
    if (isTableStart(lines, i)) {
      const headers = splitTableRow(lines[i]);
      const alignments = getTableAlignments(lines[i + 1]);
      const rows = [];
      i += 2;
      while (i < lines.length) {
        const rowLine = lines[i].trim();
        if (!rowLine || !rowLine.includes("|")) break;
        const cells = splitTableRow(lines[i]);
        const normalizedRow = headers.map((_, idx) => cells[idx] ?? "");
        rows.push(normalizedRow);
        i += 1;
      }
      blocks.push({ type: "table", headers, alignments, rows });
      continue;
    }

    // Lists
    if (UL_RE.test(line) || OL_RE.test(line)) {
      const { block, nextIndex } = parseList(lines, i);
      blocks.push(block);
      i = nextIndex;
      continue;
    }

    // Blockquote
    if (BLOCKQUOTE_RE.test(trimmed)) {
      const quoteLines = [];
      while (i < lines.length && BLOCKQUOTE_RE.test(lines[i].trim())) {
        quoteLines.push(BLOCKQUOTE_RE.exec(lines[i].trim())[1]);
        i += 1;
      }
      blocks.push({ type: "blockquote", text: quoteLines.join("\n") });
      continue;
    }

    // Standalone bold section label (e.g. "**Not eligible if**" or "**Documents needed:**")
    const boldLabelMatch = /^\*\*([^*]+?)\*\*:?$/.exec(trimmed);
    if (boldLabelMatch) {
      blocks.push({
        type: "sectionLabel",
        text: boldLabelMatch[1].replace(/:$/, "").trim(),
      });
      i += 1;
      continue;
    }

    // Paragraph (collect consecutive non-block lines)
    const paraLines = [trimmed];
    i += 1;
    while (i < lines.length && !isBlockStart(lines, i)) {
      const nextTrimmed = lines[i].trim();
      if (/^\*\*([^*]+?)\*\*:?$/.test(nextTrimmed)) break;
      paraLines.push(nextTrimmed);
      i += 1;
    }
    blocks.push({ type: "paragraph", lines: paraLines });
  }

  return blocks;
}

/**
 * Tokenize inline Markdown: code, links, bold, italic.
 * Returns an array of { type: "text" | "bold" | "italic" | "code" | "link", ... }.
 */
export function parseInlineTokens(text) {
  if (!text) return [];
  const tokens = [];
  let i = 0;
  let plain = "";

  const flushPlain = () => {
    if (plain) {
      tokens.push({ type: "text", value: plain });
      plain = "";
    }
  };

  while (i < text.length) {
    // Inline code `...`
    if (text[i] === "`") {
      const end = text.indexOf("`", i + 1);
      if (end !== -1) {
        flushPlain();
        tokens.push({ type: "code", value: text.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    // Link [label](url)
    if (text[i] === "[") {
      const closeBracket = text.indexOf("]", i + 1);
      if (closeBracket !== -1 && text[closeBracket + 1] === "(") {
        const closeParen = text.indexOf(")", closeBracket + 2);
        if (closeParen !== -1) {
          const label = text.slice(i + 1, closeBracket);
          const url = text.slice(closeBracket + 2, closeParen).trim();
          flushPlain();
          if (SAFE_URL_RE.test(url)) {
            tokens.push({ type: "link", label, url });
          } else {
            tokens.push({ type: "text", value: label });
          }
          i = closeParen + 1;
          continue;
        }
      }
    }

    // Bold **...** or __...__
    if (
      (text[i] === "*" && text[i + 1] === "*") ||
      (text[i] === "_" && text[i + 1] === "_")
    ) {
      const delim = text.slice(i, i + 2);
      const end = text.indexOf(delim, i + 2);
      if (end !== -1 && end > i + 2) {
        flushPlain();
        tokens.push({
          type: "bold",
          children: parseInlineTokens(text.slice(i + 2, end)),
        });
        i = end + 2;
        continue;
      }
    }

    // Italic *...* (avoid matching stray * with space right after opener)
    if (text[i] === "*" && text[i + 1] && text[i + 1] !== " ") {
      const end = text.indexOf("*", i + 1);
      if (end !== -1 && text[end - 1] !== " ") {
        flushPlain();
        tokens.push({
          type: "italic",
          children: parseInlineTokens(text.slice(i + 1, end)),
        });
        i = end + 1;
        continue;
      }
    }

    // Italic _..._ only at word boundaries so snake_case is preserved
    if (
      text[i] === "_" &&
      text[i + 1] &&
      text[i + 1] !== " " &&
      (i === 0 || !/[a-zA-Z0-9]/.test(text[i - 1]))
    ) {
      const end = text.indexOf("_", i + 1);
      if (
        end !== -1 &&
        text[end - 1] !== " " &&
        (end + 1 >= text.length || !/[a-zA-Z0-9]/.test(text[end + 1]))
      ) {
        flushPlain();
        tokens.push({
          type: "italic",
          children: parseInlineTokens(text.slice(i + 1, end)),
        });
        i = end + 1;
        continue;
      }
    }

    plain += text[i];
    i += 1;
  }

  flushPlain();
  return tokens;
}
