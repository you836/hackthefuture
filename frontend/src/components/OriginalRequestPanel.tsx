import type { AnalysisResponse } from '../types/brief';

interface OriginalRequestPanelProps {
  analysis: AnalysisResponse;
  activeQuote: string | null;
  onHoverQuote: (quote: string | null) => void;
}

interface TextSegment {
  text: string;
  kind: 'plain' | 'confirmed' | 'unclear' | 'both';
  matchedQuotes: string[];
}

function buildHighlightedSegments(
  original: string,
  confirmedQuotes: string[],
  unclearQuotes: string[]
): TextSegment[] {
  const len = original.length;
  const confirmedMask = new Array<boolean>(len).fill(false);
  const unclearMask = new Array<boolean>(len).fill(false);
  const quoteRefs: string[][] = Array.from({ length: len }, () => []);

  const markQuotes = (quotes: string[], mask: boolean[]) => {
    const lowerOrig = original.toLowerCase();
    for (const q of quotes) {
      if (!q.trim()) continue;
      const lowerQ = q.toLowerCase();
      let startIdx = 0;
      while (startIdx < lowerOrig.length) {
        const idx = lowerOrig.indexOf(lowerQ, startIdx);
        if (idx === -1) break;
        for (let i = idx; i < idx + q.length; i++) {
          mask[i] = true;
          if (!quoteRefs[i].includes(q)) {
            quoteRefs[i].push(q);
          }
        }
        startIdx = idx + q.length;
      }
    }
  };

  markQuotes(confirmedQuotes, confirmedMask);
  markQuotes(unclearQuotes, unclearMask);

  const segments: TextSegment[] = [];
  let i = 0;
  while (i < len) {
    const kind: TextSegment['kind'] =
      confirmedMask[i] && unclearMask[i]
        ? 'both'
        : confirmedMask[i]
        ? 'confirmed'
        : unclearMask[i]
        ? 'unclear'
        : 'plain';
    const refsKey = quoteRefs[i].join('|');
    let j = i + 1;
    while (j < len) {
      const nextKind: TextSegment['kind'] =
        confirmedMask[j] && unclearMask[j]
          ? 'both'
          : confirmedMask[j]
          ? 'confirmed'
          : unclearMask[j]
          ? 'unclear'
          : 'plain';
      if (nextKind !== kind || quoteRefs[j].join('|') !== refsKey) break;
      j++;
    }
    segments.push({
      text: original.slice(i, j),
      kind,
      matchedQuotes: quoteRefs[i],
    });
    i = j;
  }

  return segments;
}

export function OriginalRequestPanel({
  analysis,
  activeQuote,
  onHoverQuote,
}: OriginalRequestPanelProps) {
  const segments = buildHighlightedSegments(
    analysis.original_request,
    analysis.confirmed.map((c) => c.evidence),
    analysis.unclear.map((u) => u.evidence)
  );

  return (
    <section className="glass-card rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          Original Client Message
        </h2>
        <div className="flex items-center gap-3 text-[11px] font-medium text-slate-300">
          <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Confirmed
          </span>
          <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Unclear
          </span>
        </div>
      </div>

      <p className="mt-3.5 whitespace-pre-wrap text-[15px] leading-7 tracking-[-0.005em] text-slate-100">
        {segments.map((seg, idx) => {
          if (seg.kind === 'plain') {
            return <span key={idx}>{seg.text}</span>;
          }
          const isActive =
            activeQuote !== null &&
            seg.matchedQuotes.some((q) => q.toLowerCase() === activeQuote.toLowerCase());

          const colorClass =
            seg.kind === 'confirmed'
              ? 'bg-emerald-400/20 text-emerald-200 ring-1 ring-emerald-400/30'
              : seg.kind === 'unclear'
              ? 'bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/30'
              : 'bg-amber-400/20 text-white underline decoration-emerald-400 decoration-2 underline-offset-2';

          return (
            <mark
              key={idx}
              onMouseEnter={() => onHoverQuote(seg.matchedQuotes[0] ?? null)}
              onMouseLeave={() => onHoverQuote(null)}
              className={`rounded-md px-1.5 py-0.5 transition ${colorClass} ${
                isActive ? 'ring-2 ring-white/90 ring-offset-1 ring-offset-slate-900' : ''
              }`}
            >
              {seg.text}
            </mark>
          );
        })}
      </p>
    </section>
  );
}
