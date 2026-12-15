"use client";

import React from "react";

function renderInlineTokens(text: string): React.ReactNode[] {
  const tokenRegex =
    /(\{\{\s*[a-zA-Z0-9_.-]+\s*\}\}|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (/^\{\{\s*[a-zA-Z0-9_.-]+\s*\}\}$/.test(part)) {
      return (
        <span
          key={idx}
          className="rounded border border-[#E5D9CC] bg-[#F7F0E7] px-1.5 py-0.5 font-mono text-xs font-medium text-[#C83E26]"
        >
          {part}
        </span>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={idx}
          className="rounded bg-[#F7F0E7] px-1 py-0.5 font-mono text-xs text-[#1F1815]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-[#1F1815]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function PromptPreview({ content }: { content: string }) {
  if (!content.trim()) {
    return (
      <span className="text-sm text-[#6E5F56]">Nothing to preview yet.</span>
    );
  }

  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    if (line.trimStart().startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push(
        <pre
          key={blocks.length}
          className="overflow-x-auto rounded-lg border border-[#E5D9CC] bg-[#F7F0E7] p-3 font-mono text-xs text-[#1F1815] leading-relaxed"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const headingClass =
        level === 1
          ? "text-lg font-semibold text-[#1F1815]"
          : level === 2
            ? "text-base font-semibold text-[#1F1815]"
            : "text-sm font-semibold text-[#1F1815]";
      blocks.push(
        <div key={blocks.length} className={headingClass}>
          {renderInlineTokens(text)}
        </div>
      );
      i++;
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(
        <blockquote
          key={blocks.length}
          className="border-l-2 border-[#E5D9CC] pl-3 text-sm text-[#6E5F56] leading-relaxed space-y-1"
        >
          {quoteLines.map((q, idx) => (
            <p key={idx}>{renderInlineTokens(q)}</p>
          ))}
        </blockquote>
      );
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul
          key={blocks.length}
          className="list-disc pl-5 text-sm text-[#1F1815] leading-relaxed space-y-1"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineTokens(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol
          key={blocks.length}
          className="list-decimal pl-5 text-sm text-[#1F1815] leading-relaxed space-y-1"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineTokens(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trimStart().startsWith("```") &&
      !/^(#{1,3})\s+/.test(lines[i]) &&
      !/^>\s?/.test(lines[i]) &&
      !/^[-*]\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push(
      <p key={blocks.length} className="text-sm text-[#1F1815] leading-relaxed">
        {paraLines.map((pLine, idx) => (
          <React.Fragment key={idx}>
            {idx > 0 && <br />}
            {renderInlineTokens(pLine)}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return <div className="space-y-3">{blocks}</div>;
}
