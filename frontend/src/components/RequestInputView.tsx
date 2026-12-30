import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { SAMPLE_REQUESTS } from '../data/samples';

interface RequestInputViewProps {
  value: string;
  onChange: (val: string) => void;
  onAnalyze: () => void;
  isLoading: boolean;
  error: string | null;
}

const MAX_CHARS = 5000;

export function RequestInputView({
  value,
  onChange,
  onAnalyze,
  isLoading,
  error,
}: RequestInputViewProps) {
  const isOverLimit = value.length > MAX_CHARS;

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Turn vague client messages into clear briefs
        </h1>
        <p className="mt-3 text-sm text-slate-500 sm:text-base">
          Paste any chat or email request. We separate what&rsquo;s{' '}
          <span className="font-medium text-emerald-700">confirmed</span>,{' '}
          <span className="font-medium text-amber-700">unclear</span>, and{' '}
          <span className="font-medium text-rose-700">missing</span> — without guessing.
        </p>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <label
          htmlFor="client-request-input"
          className="block text-sm font-medium text-slate-700"
        >
          Client Request
        </label>

        <textarea
          id="client-request-input"
          rows={5}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder='e.g. "Build a modern e-commerce website with payment integration within two weeks."'
          className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
        />

        {error && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Try an example:</span>
          {SAMPLE_REQUESTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onChange(sample.text)}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              {sample.label}
            </button>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
          <span
            className={`text-xs ${
              isOverLimit ? 'font-medium text-rose-600' : 'text-slate-400'
            }`}
          >
            {value.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
          </span>

          <button
            type="button"
            disabled={isLoading || !value.trim() || isOverLimit}
            onClick={onAnalyze}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                Analyze Request
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-slate-400">
        No login required · Nothing is saved to a database · Do not paste passwords or secrets
      </p>
    </div>
  );
}
