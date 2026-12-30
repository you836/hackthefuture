import { useState } from 'react';
import { Check, CheckSquare, Copy, Plus, Square } from 'lucide-react';
import type { EditableDeliverable, EditableQuestion, QuestionPriority } from '../types/brief';

interface DeliverablesAndQuestionsPanelProps {
  deliverables: EditableDeliverable[];
  questions: EditableQuestion[];
  onToggleDeliverable: (id: string) => void;
  onAddDeliverable: (title: string) => void;
  onToggleQuestion: (id: string) => void;
  onUpdateQuestionText: (id: string, text: string) => void;
  onCopyQuestions: () => void;
  copiedQuestions: boolean;
}

const PRIORITY_COLORS: Record<QuestionPriority, string> = {
  High: 'text-rose-200 bg-rose-500/20 ring-1 ring-rose-400/30',
  Medium: 'text-amber-200 bg-amber-500/20 ring-1 ring-amber-400/30',
  Low: 'text-slate-300 bg-white/10 ring-1 ring-white/15',
};

export function DeliverablesAndQuestionsPanel({
  deliverables,
  questions,
  onToggleDeliverable,
  onAddDeliverable,
  onToggleQuestion,
  onUpdateQuestionText,
  onCopyQuestions,
  copiedQuestions,
}: DeliverablesAndQuestionsPanelProps) {
  const [newDeliverable, setNewDeliverable] = useState('');
  const selectedCount = questions.filter((q) => q.selected).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeliverable.trim()) return;
    onAddDeliverable(newDeliverable.trim());
    setNewDeliverable('');
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Prioritized Client Questions */}
      <section className="glass-card rounded-3xl p-6 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight text-white">
              Questions for the Client
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Ordered by priority · Edit or uncheck before copying
            </p>
          </div>

          <button
            type="button"
            onClick={onCopyQuestions}
            disabled={selectedCount === 0}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-slate-200 disabled:opacity-40 cursor-pointer"
          >
            {copiedQuestions ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Copied ({selectedCount})
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Questions ({selectedCount})
              </>
            )}
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {questions.length === 0 ? (
            <p className="text-sm text-slate-400">No clarification questions needed.</p>
          ) : (
            questions.map((q) => (
              <div
                key={q.id}
                className={`glass-card-inner rounded-2xl p-3.5 transition ${
                  q.selected ? '' : 'opacity-45'
                }`}
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleQuestion(q.id)}
                    className="text-slate-200 cursor-pointer"
                    aria-label="Toggle question"
                  >
                    {q.selected ? (
                      <CheckSquare className="h-4 w-4 text-sky-400" />
                    ) : (
                      <Square className="h-4 w-4 text-slate-500" />
                    )}
                  </button>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold ${PRIORITY_COLORS[q.priority]}`}
                  >
                    {q.priority}
                  </span>
                </div>

                <textarea
                  rows={2}
                  value={q.question}
                  onChange={(e) => onUpdateQuestionText(q.id, e.target.value)}
                  className="mt-2 w-full resize-y rounded-xl border border-transparent bg-white/[0.04] px-3 py-2 text-[13.5px] leading-relaxed text-slate-100 focus:border-white/25 focus:bg-white/[0.07] focus:outline-none"
                />
              </div>
            ))
          )}
        </div>
      </section>

      {/* Confirmed Deliverables Checklist */}
      <section className="glass-card rounded-3xl p-6 lg:col-span-5">
        <div className="border-b border-white/10 pb-4">
          <h2 className="font-display text-lg font-bold tracking-tight text-white">
            Deliverables Checklist
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Based only on confirmed requirements
          </p>
        </div>

        <div className="mt-4">
          {deliverables.length === 0 ? (
            <p className="text-sm text-slate-400">
              No confirmed deliverables yet. Add one below once confirmed.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {deliverables.map((item) => (
                <li
                  key={item.id}
                  className="glass-card-inner flex items-start gap-2.5 rounded-2xl p-3.5"
                >
                  <button
                    type="button"
                    onClick={() => onToggleDeliverable(item.id)}
                    className="mt-0.5 shrink-0 text-slate-200 cursor-pointer"
                    aria-label={`Toggle ${item.title}`}
                  >
                    {item.checked ? (
                      <CheckSquare className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Square className="h-4 w-4 text-slate-500" />
                    )}
                  </button>
                  <p
                    className={`text-[13.5px] leading-snug ${
                      item.checked ? 'text-slate-500 line-through' : 'text-slate-100'
                    }`}
                  >
                    {item.title}
                  </p>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleAdd} className="mt-4 flex gap-2">
            <input
              type="text"
              value={newDeliverable}
              onChange={(e) => setNewDeliverable(e.target.value)}
              placeholder="Add confirmed deliverable..."
              className="glass-card-inner flex-1 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!newDeliverable.trim()}
              className="glass-pill inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/15 disabled:opacity-40 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
