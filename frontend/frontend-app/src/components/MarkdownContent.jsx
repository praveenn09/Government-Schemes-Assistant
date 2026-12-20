import { Fragment } from "react";
import { parseInlineTokens, parseMarkdownBlocks } from "../utils/markdownParser";

function renderTokenList(tokens) {
  return tokens.map((token, idx) => {
    switch (token.type) {
      case "bold":
        return (
          <strong key={idx} className="font-semibold text-slate-900">
            {renderTokenList(token.children)}
          </strong>
        );
      case "italic":
        return (
          <em key={idx} className="italic text-slate-700">
            {renderTokenList(token.children)}
          </em>
        );
      case "code":
        return (
          <code
            key={idx}
            className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-indigo-900"
          >
            {token.value}
          </code>
        );
      case "link":
        return (
          <a
            key={idx}
            href={token.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-indigo-700 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-900"
          >
            {token.label}
          </a>
        );
      default:
        return <Fragment key={idx}>{token.value}</Fragment>;
    }
  });
}

function InlineText({ text }) {
  return renderTokenList(parseInlineTokens(text));
}

function ListBlock({ block, depth = 0 }) {
  const Tag = block.type === "ol" ? "ol" : "ul";
  const listStyle =
    block.type === "ol"
      ? "list-decimal space-y-2 pl-5 marker:font-semibold marker:text-indigo-700"
      : "list-disc space-y-1.5 pl-5 marker:text-indigo-500";

  return (
    <Tag className={`${listStyle} ${depth > 0 ? "mt-1.5" : ""}`}>
      {block.items.map((item, idx) => (
        <li key={idx} className="leading-relaxed text-slate-700">
          {item.text && <InlineText text={item.text} />}
          {item.children.map((child, childIdx) => (
            <ListBlock key={childIdx} block={child} depth={depth + 1} />
          ))}
        </li>
      ))}
    </Tag>
  );
}

const ALIGN_CLASS = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

function getSectionTone(label) {
  const lower = label.toLowerCase();
  if (lower.includes("not eligible") || lower.includes("exclusion") || lower.includes("अपात्र")) {
    return "border-rose-200 bg-rose-50/70 text-rose-900";
  }
  if (lower.includes("benefit") || lower.includes("लाभ")) {
    return "border-emerald-200 bg-emerald-50/70 text-emerald-900";
  }
  if (lower.includes("document") || lower.includes("दस्तावेज़")) {
    return "border-amber-200 bg-amber-50/70 text-amber-900";
  }
  return "border-indigo-200 bg-indigo-50/70 text-indigo-950";
}

export default function MarkdownContent({ text }) {
  const blocks = parseMarkdownBlocks(text);

  return (
    <div className="min-w-0 space-y-3 text-sm leading-relaxed text-slate-700">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case "heading": {
            const sizes = {
              1: "text-base font-bold text-slate-900",
              2: "text-[15px] font-semibold text-slate-900",
              3: "text-sm font-semibold text-indigo-950",
              4: "text-sm font-semibold text-slate-800",
            };
            return (
              <h3 key={idx} className={`pt-1 ${sizes[block.level] || sizes[3]}`}>
                <InlineText text={block.text} />
              </h3>
            );
          }

          case "sectionLabel":
            return (
              <div key={idx} className="pt-1">
                <span
                  className={`inline-block rounded-md border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${getSectionTone(
                    block.text
                  )}`}
                >
                  {block.text}
                </span>
              </div>
            );

          case "table":
            return (
              <div
                key={idx}
                className="overflow-x-auto rounded-xl border border-slate-200/90 bg-white shadow-xs"
              >
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-slate-200 bg-indigo-50/80 text-xs font-semibold uppercase tracking-wide text-indigo-950">
                      {block.headers.map((header, hIdx) => (
                        <th
                          key={hIdx}
                          className={`px-3.5 py-2.5 ${
                            ALIGN_CLASS[block.alignments[hIdx]] || "text-left"
                          }`}
                        >
                          <InlineText text={header} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {block.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="transition-colors odd:bg-white even:bg-slate-50/50 hover:bg-indigo-50/30"
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-3.5 py-2.5 align-top leading-relaxed ${
                              cIdx === 0
                                ? "w-[30%] min-w-[130px] font-semibold text-slate-900"
                                : "text-slate-700"
                            } ${ALIGN_CLASS[block.alignments[cIdx]] || "text-left"}`}
                          >
                            <InlineText text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case "ul":
          case "ol":
            return <ListBlock key={idx} block={block} />;

          case "blockquote":
            return (
              <blockquote
                key={idx}
                className="border-l-3 border-indigo-400 bg-indigo-50/50 px-3 py-2 text-slate-700 rounded-r-lg"
              >
                <InlineText text={block.text} />
              </blockquote>
            );

          case "code":
            return (
              <pre
                key={idx}
                className="overflow-x-auto rounded-xl bg-slate-900 p-3 font-mono text-xs text-slate-100"
              >
                <code>{block.content}</code>
              </pre>
            );

          case "hr":
            return <hr key={idx} className="border-slate-200" />;

          case "paragraph":
          default: {
            const joined = block.lines.join(" ");
            const isDisclaimer =
              /please confirm on the official portal/i.test(joined) ||
              /आधिकारिक पोर्टल पर/i.test(joined);

            if (isDisclaimer) {
              return (
                <p
                  key={idx}
                  className="border-t border-slate-100 pt-2 text-xs font-medium text-slate-500"
                >
                  <InlineText text={joined} />
                </p>
              );
            }

            return (
              <p key={idx} className="leading-relaxed text-slate-700">
                {block.lines.map((line, lIdx) => (
                  <Fragment key={lIdx}>
                    {lIdx > 0 && <br />}
                    <InlineText text={line} />
                  </Fragment>
                ))}
              </p>
            );
          }
        }
      })}
    </div>
  );
}
