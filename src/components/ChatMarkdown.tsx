import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface ChatMarkdownProps {
  content: string;
}

export const ChatMarkdown: React.FC<ChatMarkdownProps> = ({ content }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Split content by code blocks ```...```
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2 text-xs leading-relaxed break-words text-slate-800">
      {parts.map((part, index) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          // Extract language and code body
          const firstLineBreak = part.indexOf('\n');
          const lang = part.slice(3, firstLineBreak).trim() || 'code';
          const codeBody = part.slice(firstLineBreak + 1, -3);

          return (
            <div key={index} className="my-2 rounded-lg overflow-hidden border border-slate-700 bg-slate-950 text-slate-100 font-mono text-[11px] shadow-xs">
              <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[10px] text-slate-400">
                <span className="uppercase font-semibold tracking-wider text-indigo-400">{lang}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(codeBody, index)}
                  className="flex items-center gap-1 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {copiedIndex === index ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3 overflow-x-auto scrollbar-thin text-slate-200 whitespace-pre">
                <code>{codeBody}</code>
              </pre>
            </div>
          );
        }

        // Render standard text with inline markdown
        return (
          <div key={index} className="space-y-1.5">
            {part.split('\n\n').map((paragraph, pIdx) => {
              if (!paragraph.trim()) return null;

              // Headings
              if (paragraph.startsWith('### ')) {
                return <h4 key={pIdx} className="font-bold text-slate-900 text-xs mt-2 pt-1">{renderInline(paragraph.slice(4))}</h4>;
              }
              if (paragraph.startsWith('## ')) {
                return <h3 key={pIdx} className="font-bold text-slate-900 text-sm mt-3 pt-1">{renderInline(paragraph.slice(3))}</h3>;
              }
              if (paragraph.startsWith('# ')) {
                return <h2 key={pIdx} className="font-bold text-slate-900 text-base mt-3 pt-1">{renderInline(paragraph.slice(2))}</h2>;
              }

              // Bullet list lines
              const lines = paragraph.split('\n');
              const isList = lines.every(l => l.trim().startsWith('- ') || l.trim().startsWith('* ') || /^\d+\.\s/.test(l.trim()));

              if (isList) {
                return (
                  <ul key={pIdx} className="space-y-1 pl-4 my-1.5 list-disc marker:text-indigo-500">
                    {lines.map((line, lIdx) => {
                      const cleanLine = line.trim().replace(/^[-*]\s+|\d+\.\s+/, '');
                      return <li key={lIdx}>{renderInline(cleanLine)}</li>;
                    })}
                  </ul>
                );
              }

              return (
                <p key={pIdx} className="leading-relaxed">
                  {lines.map((line, lIdx) => (
                    <React.Fragment key={lIdx}>
                      {renderInline(line)}
                      {lIdx < lines.length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

function renderInline(text: string): React.ReactNode {
  // Regex to match `code` and **bold** and *italic*
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);

  return tokens.map((token, i) => {
    if (token.startsWith('`') && token.endsWith('`')) {
      return (
        <code key={i} className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-200/80 text-indigo-700 font-mono text-[11px] font-medium border border-slate-300/60">
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith('**') && token.endsWith('**')) {
      return <strong key={i} className="font-semibold text-slate-900">{token.slice(2, -2)}</strong>;
    }
    if (token.startsWith('*') && token.endsWith('*')) {
      return <em key={i} className="italic text-slate-800">{token.slice(1, -1)}</em>;
    }
    return token;
  });
}
