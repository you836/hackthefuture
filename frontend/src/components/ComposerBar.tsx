import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Cpu } from 'lucide-react';
import type { ModelOption } from '../types/brief';
import AgentRelay from './AgentRelay';
import type { AgentRelayItem } from './AgentRelay';
import FoldSend from './FoldSend';

interface ComposerBarProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: () => Promise<void>;
  isLoading: boolean;
  models: ModelOption[];
  selectedModelId: string;
  onSelectModel: (id: string) => void;
  placeholder?: string;
}

const MAX_CHARS = 5000;
const MODEL_COLORS = ['#46bfa6', '#a689ff', '#38bdf8', '#fc995c', '#94a3b8'];

export function ComposerBar({
  value,
  onChange,
  onSubmit,
  isLoading,
  models,
  selectedModelId,
  onSelectModel,
  placeholder = 'Paste a client message from WhatsApp, Slack, or email...',
}: ComposerBarProps) {
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const selectedModel =
    models.find((m) => m.id === selectedModelId) || models[0];
  const isOverLimit = value.length > MAX_CHARS;
  const canSend = !isLoading && value.trim().length > 0 && !isOverLimit;

  const relayAgents = useMemo<AgentRelayItem[]>(
    () =>
      models.map((m, idx) => ({
        id: m.id,
        name: m.name,
        task: m.badge,
        color: MODEL_COLORS[idx % MODEL_COLORS.length],
      })),
    [models]
  );

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setModelMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModelMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (canSend) {
        onSubmit().catch(() => {});
      }
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="glass-card relative rounded-3xl transition focus-within:border-white/30">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="panel-scroll block max-h-[180px] w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />

        {/* Bottom composer controls */}
        <div className="flex items-center justify-between gap-2 px-3 pb-2.5 pt-1">
          {/* Working Model Selector with AgentRelay */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setModelMenuOpen((o) => !o)}
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-100 transition hover:bg-white/15 cursor-pointer"
            >
              <Cpu className="h-3.5 w-3.5 text-slate-400" />
              <span className="max-w-[140px] truncate sm:max-w-none">
                {selectedModel?.name ?? 'Select Model'}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-slate-400 transition ${
                  modelMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {modelMenuOpen && (
              <div className="glass-sidebar absolute bottom-full left-0 z-50 mb-2 w-[340px] max-w-[calc(100vw-2rem)] overflow-x-auto rounded-3xl p-3.5 sm:w-[372px]">
                <AgentRelay
                  agents={relayAgents}
                  value={selectedModelId}
                  onChange={(id) => onSelectModel(id)}
                  label="Model"
                  width="100%"
                  spacing={8}
                  duration={680}
                  showTasks={true}
                  colored={true}
                />
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {value.length > 0 && (
              <span
                className={`hidden text-[11px] sm:inline ${
                  isOverLimit ? 'font-semibold text-rose-400' : 'text-slate-500'
                }`}
              >
                {value.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
              </span>
            )}

            <FoldSend
              onSend={onSubmit}
              disabled={!canSend}
              label="Analyze"
              pendingLabel="Analyzing"
              successLabel="Done"
              retryLabel="Retry"
              background="#ffffff"
              color="#09090b"
              successColor="#059669"
              errorColor="#e11d48"
              width={118}
              height={36}
              radius={12}
              resetDelay={1200}
            />
          </div>
        </div>
      </div>

      <p className="mt-2 text-center text-[11px] text-slate-500">
        Enter to send · Shift + Enter for new line · Verbatim quotes verified
      </p>
    </div>
  );
}
