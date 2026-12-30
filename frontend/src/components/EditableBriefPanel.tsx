import { Check, Copy } from 'lucide-react';

interface EditableBriefPanelProps {
  projectBrief: string;
  onChangeBrief: (value: string) => void;
  onCopyBrief: () => void;
  copiedBrief: boolean;
}

export function EditableBriefPanel({
  projectBrief,
  onChangeBrief,
  onCopyBrief,
  copiedBrief,
}: EditableBriefPanelProps) {
  return (
    <section className="glass-card rounded-3xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-white">
            Draft Project Brief
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Confirmed facts only · Unknown details stay &ldquo;To be confirmed&rdquo; · Click below to edit
          </p>
        </div>

        <button
          type="button"
          onClick={onCopyBrief}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-slate-200 cursor-pointer"
        >
          {copiedBrief ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy Brief
            </>
          )}
        </button>
      </div>

      <textarea
        rows={16}
        value={projectBrief}
        onChange={(e) => onChangeBrief(e.target.value)}
        className="glass-card-inner mt-4 w-full resize-y rounded-2xl p-4 text-[14px] leading-7 tracking-[-0.005em] text-slate-100 focus:border-white/30 focus:outline-none"
      />
    </section>
  );
}
