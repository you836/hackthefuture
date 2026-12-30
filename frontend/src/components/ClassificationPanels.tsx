import { AlertTriangle, CheckCircle2, HelpCircle } from 'lucide-react';
import type { AnalysisResponse } from '../types/brief';
import SplitText from './SplitText';

interface ClassificationPanelsProps {
  analysis: AnalysisResponse;
  activeQuote: string | null;
  onHoverQuote: (quote: string | null) => void;
}

export function ClassificationPanels({
  analysis,
  activeQuote,
  onHoverQuote,
}: ClassificationPanelsProps) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {/* Confirmed */}
      <section className="glass-card rounded-3xl p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display flex items-center gap-2 text-sm font-bold tracking-tight text-emerald-300">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <SplitText
              text="Confirmed"
              tag="span"
              trigger="load"
              effect="rise"
              delay={25}
              duration={0.6}
              textAlign="left"
            />
          </h3>
          <span className="glass-pill rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
            {analysis.confirmed.length}
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {analysis.confirmed.length === 0 ? (
            <p className="text-xs text-slate-400">No explicit facts found yet.</p>
          ) : (
            analysis.confirmed.map((entry, idx) => {
              const isActive =
                activeQuote?.toLowerCase() === entry.evidence.toLowerCase();
              return (
                <div
                  key={idx}
                  onMouseEnter={() => onHoverQuote(entry.evidence)}
                  onMouseLeave={() => onHoverQuote(null)}
                  className={`glass-card-inner rounded-2xl p-3.5 transition ${
                    isActive
                      ? 'border-emerald-400/70 bg-emerald-500/10'
                      : 'hover:border-emerald-400/40'
                  }`}
                >
                  <p className="font-display text-[13.5px] font-semibold leading-snug text-white">
                    {entry.item}
                  </p>
                  <p className="mt-1.5 inline-block rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-300">
                    &ldquo;{entry.evidence}&rdquo;
                  </p>
                  {entry.explanation && (
                    <p className="mt-2 text-xs leading-relaxed text-slate-300/85">
                      {entry.explanation}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Unclear */}
      <section className="glass-card rounded-3xl p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display flex items-center gap-2 text-sm font-bold tracking-tight text-amber-300">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <SplitText
              text="Unclear"
              tag="span"
              trigger="load"
              effect="rise"
              delay={25}
              duration={0.6}
              textAlign="left"
            />
          </h3>
          <span className="glass-pill rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300">
            {analysis.unclear.length}
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {analysis.unclear.length === 0 ? (
            <p className="text-xs text-slate-400">No vague wording detected.</p>
          ) : (
            analysis.unclear.map((entry, idx) => {
              const isActive =
                activeQuote?.toLowerCase() === entry.evidence.toLowerCase();
              return (
                <div
                  key={idx}
                  onMouseEnter={() => onHoverQuote(entry.evidence)}
                  onMouseLeave={() => onHoverQuote(null)}
                  className={`glass-card-inner rounded-2xl p-3.5 transition ${
                    isActive
                      ? 'border-amber-400/70 bg-amber-500/10'
                      : 'hover:border-amber-400/40'
                  }`}
                >
                  <p className="font-display text-[13.5px] font-semibold leading-snug text-white">
                    {entry.item}
                  </p>
                  <p className="mt-1.5 inline-block rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-medium text-amber-300">
                    &ldquo;{entry.evidence}&rdquo;
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300/85">
                    {entry.explanation}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Missing */}
      <section className="glass-card rounded-3xl p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display flex items-center gap-2 text-sm font-bold tracking-tight text-rose-300">
            <HelpCircle className="h-4 w-4 text-rose-400" />
            <SplitText
              text="Missing"
              tag="span"
              trigger="load"
              effect="rise"
              delay={25}
              duration={0.6}
              textAlign="left"
            />
          </h3>
          <span className="glass-pill rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold text-rose-300">
            {analysis.missing.length}
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {analysis.missing.length === 0 ? (
            <p className="text-xs text-slate-400">All key decisions were covered.</p>
          ) : (
            analysis.missing.map((entry, idx) => (
              <div
                key={idx}
                className="glass-card-inner rounded-2xl p-3.5 transition hover:border-rose-400/35"
              >
                <p className="font-display text-[13.5px] font-semibold leading-snug text-white">
                  {entry.item}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300/85">
                  {entry.explanation}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
