import { FileText, RotateCcw } from 'lucide-react';

interface HeaderProps {
  hasAnalysis: boolean;
  onReset: () => void;
}

export function Header({ hasAnalysis, onReset }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
            <FileText className="h-4 w-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-slate-900">
            BriefReady
          </span>
        </div>

        {hasAnalysis && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Request
          </button>
        )}
      </div>
    </header>
  );
}
