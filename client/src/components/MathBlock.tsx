import katex from "katex";
import "katex/dist/katex.min.css";
import { useMemo } from "react";

interface MathBlockProps {
  math: string;
  display?: boolean;
  className?: string;
}

export function MathBlock({ math, display = false, className = "" }: MathBlockProps) {
  const html = useMemo(() => {
    if (!math || math.trim() === "") return "";
    try {
      return katex.renderToString(math, {
        throwOnError: false,
        displayMode: display,
        trust: false,
        strict: false,
      });
    } catch (e) {
      return `<span style="font-family:monospace;color:hsl(43,96%,56%)">${math}</span>`;
    }
  }, [math, display]);

  if (display) {
    return (
      <div
        className={`katex-display-wrapper overflow-x-auto ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
  return (
    <span
      className={`katex-inline-wrapper ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

// ---------------------------------------------------------------
// Token types produced by the parser
// ---------------------------------------------------------------
type Token =
  | { type: "text"; content: string }
  | { type: "inline"; content: string }
  | { type: "display"; content: string };

/**
 * Tokenise a string that may contain any mix of:
 *   \[...\]   — display math
 *   \(...\)   — inline math  (LaTeX standard)
 *   $$...$$   — display math (Markdown standard)
 *   $...$     — inline math  (Markdown standard)
 *
 * Processed in priority order so longer delimiters win.
 */
function tokenise(text: string): Token[] {
  const tokens: Token[] = [];
  // Regex: match \[...\] | \(...\) | $$...$$ | $...$
  // The order inside the alternation matters — $$ must come before $
  const pattern = /\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$\$[\s\S]*?\$\$|\$[^$\n]+?\$/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    // Push any plain text before this match
    if (match.index > lastIndex) {
      tokens.push({ type: "text", content: text.slice(lastIndex, match.index) });
    }

    const raw = match[0];

    if (raw.startsWith("\\[")) {
      tokens.push({ type: "display", content: raw.slice(2, -2).trim() });
    } else if (raw.startsWith("\\(")) {
      tokens.push({ type: "inline", content: raw.slice(2, -2).trim() });
    } else if (raw.startsWith("$$")) {
      tokens.push({ type: "display", content: raw.slice(2, -2).trim() });
    } else {
      // $...$
      tokens.push({ type: "inline", content: raw.slice(1, -1).trim() });
    }

    lastIndex = match.index + raw.length;
  }

  // Remainder
  if (lastIndex < text.length) {
    tokens.push({ type: "text", content: text.slice(lastIndex) });
  }

  return tokens;
}

// ---------------------------------------------------------------
// RichText — renders plain text + any mix of math delimiters
// ---------------------------------------------------------------
export function RichText({ text, className = "" }: { text: string; className?: string }) {
  const tokens = useMemo(() => tokenise(text ?? ""), [text]);

  if (!text) return null;

  return (
    <span className={className}>
      {tokens.map((tok, i) => {
        if (tok.type === "inline") {
          return <MathBlock key={i} math={tok.content} />;
        }
        if (tok.type === "display") {
          return <MathBlock key={i} math={tok.content} display className="my-2" />;
        }
        return <span key={i}>{tok.content}</span>;
      })}
    </span>
  );
}
