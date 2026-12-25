import React, { useState } from 'react';
import { GeneratedFile } from '../types';
import { Copy, Check, FileCode, Folder, Info } from 'lucide-react';

interface CodeViewerProps {
  files: GeneratedFile[];
}

export const CodeViewer: React.FC<CodeViewerProps> = ({ files }) => {
  const [selectedFilePath, setSelectedFilePath] = useState<string>(
    files[0]?.path || ''
  );
  const [copied, setCopied] = useState<boolean>(false);

  const activeFile = files.find((f) => f.path === selectedFilePath) || files[0];

  const handleCopy = () => {
    if (!activeFile) return;
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getBadgeColor = (category: string) => {
    switch (category) {
      case 'kotlin':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'swift':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'xml':
        return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'gradle':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'json':
        return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'typescript':
      case 'javascript':
        return 'text-cyan-600 bg-cyan-50 border-cyan-200';
      case 'markdown':
      case 'doc':
        return 'text-indigo-600 bg-indigo-50 border-indigo-200';
      default:
        return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
      {/* File Navigation Strip & Category Groups */}
      <div className="border-b border-slate-200 bg-slate-50/70 p-2 overflow-x-auto flex items-center gap-1.5 scrollbar-thin">
        {files.map((file) => {
          const isSelected = file.path === selectedFilePath;
          return (
            <button
              key={file.path}
              onClick={() => {
                setSelectedFilePath(file.path);
                setCopied(false);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
                isSelected
                  ? 'bg-white text-indigo-700 shadow-xs border border-slate-200 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <FileCode className={`w-3.5 h-3.5 ${isSelected ? 'text-indigo-600' : 'text-slate-400'}`} />
              {file.name}
            </button>
          );
        })}
      </div>

      {/* Active File Header */}
      {activeFile && (
        <div className="px-4 py-3 bg-white border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-slate-800">
              {activeFile.path}
            </span>
            <span
              className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${getBadgeColor(
                activeFile.category
              )}`}
            >
              {activeFile.category.toUpperCase()}
            </span>
          </div>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied to clipboard</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-500" />
                <span>Copy File</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* File Purpose Description */}
      {activeFile && (
        <div className="px-4 py-2 bg-indigo-50/40 border-b border-indigo-100/60 flex items-start gap-2 text-xs text-indigo-950">
          <Info className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
          <span>{activeFile.description}</span>
        </div>
      )}

      {/* Code Display Area with Line Numbers */}
      {activeFile && (
        <div className="relative font-mono text-xs bg-slate-950 text-slate-200 overflow-x-auto max-h-[540px] p-4 scrollbar-thin">
          <pre className="flex">
            {/* Line numbers */}
            <div className="select-none pr-4 text-slate-600 text-right font-mono opacity-60">
              {activeFile.content.split('\n').map((_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            {/* Code Body */}
            <code className="text-slate-100 flex-1 whitespace-pre leading-relaxed">
              {activeFile.content}
            </code>
          </pre>
        </div>
      )}
    </div>
  );
};
