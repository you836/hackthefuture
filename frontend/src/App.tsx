import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Globe,
  PanelLeft,
  Plus,
  Rocket,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import Antigravity from './components/Antigravity';
import { AssistantResponseCard } from './components/AssistantResponseCard';
import { ComposerBar } from './components/ComposerBar';
import GlassIcons from './components/GlassIcons';
import { Sidebar } from './components/Sidebar';
import SplitText from './components/SplitText';
import { StartScreen } from './components/StartScreen';
import { SAMPLE_REQUESTS } from './data/samples';
import type { BriefExchange, BriefThread, ModelOption } from './types/brief';
import {
  DEFAULT_MODELS,
  analyzeClientRequest,
  fetchAvailableModels,
} from './utils/localAnalyzer';

export function App() {
  const [started, setStarted] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [models, setModels] = useState<ModelOption[]>(DEFAULT_MODELS);
  const [selectedModelId, setSelectedModelId] = useState<string>(
    'llama-3.3-70b-versatile'
  );

  const [threads, setThreads] = useState<BriefThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  // Open sidebar by default on wide desktop screens
  useEffect(() => {
    if (window.innerWidth >= 1024) {
      setSidebarOpen(true);
    }
  }, []);

  // Load live working models from backend if available
  useEffect(() => {
    fetchAvailableModels().then((res) => {
      setModels(res.models);
      setSelectedModelId(res.defaultModel);
    });
  }, []);

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? null;

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.exchanges.length, isLoading]);

  const runAnalysis = async (messageText: string, replaceExchangeId?: string) => {
    const trimmed = messageText.trim();
    if (!trimmed) return;
    setError(null);
    setIsLoading(true);

    try {
      const result = await analyzeClientRequest(trimmed, selectedModelId);
      const newExchange: BriefExchange = {
        id: replaceExchangeId ?? `ex-${Date.now()}`,
        userMessage: trimmed,
        modelId: selectedModelId,
        analysis: result,
        projectBrief: result.project_brief,
        deliverables: result.deliverables.map((title, idx) => ({
          id: `d-${idx}`,
          title,
          checked: false,
        })),
        questions: result.questions.map((q, idx) => ({
          id: `q-${idx}`,
          question: q.question,
          priority: q.priority,
          selected: true,
        })),
      };

      if (activeThreadId) {
        setThreads((prev) =>
          prev.map((t) => {
            if (t.id !== activeThreadId) return t;
            const exchanges = replaceExchangeId
              ? t.exchanges.map((ex) =>
                  ex.id === replaceExchangeId ? newExchange : ex
                )
              : [...t.exchanges, newExchange];
            return { ...t, exchanges };
          })
        );
      } else {
        const newThread: BriefThread = {
          id: `thread-${Date.now()}`,
          title: trimmed.length > 42 ? `${trimmed.slice(0, 42)}...` : trimmed,
          createdAt: Date.now(),
          exchanges: [newExchange],
        };
        setThreads((prev) => [newThread, ...prev]);
        setActiveThreadId(newThread.id);
      }

      if (!replaceExchangeId) {
        setInput('');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to analyze the project request. Please try again.'
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateExchange = (
    exchangeId: string,
    updater: (ex: BriefExchange) => BriefExchange
  ) => {
    if (!activeThreadId) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThreadId
          ? {
              ...t,
              exchanges: t.exchanges.map((ex) =>
                ex.id === exchangeId ? updater(ex) : ex
              ),
            }
          : t
      )
    );
  };

  const handleNewThread = () => {
    setActiveThreadId(null);
    setError(null);
  };

  const handleDeleteThread = (id: string) => {
    setThreads((prev) => prev.filter((t) => t.id !== id));
    if (activeThreadId === id) {
      setActiveThreadId(null);
    }
  };

  const activeModel = models.find((m) => m.id === selectedModelId) || models[0];

  if (!started) {
    return <StartScreen onGetStarted={() => setStarted(true)} />;
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-slate-950 text-slate-100">
      {/* Collapsible Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
        threads={threads}
        activeThreadId={activeThreadId}
        onSelectThread={(id) => {
          setActiveThreadId(id);
          setError(null);
        }}
        onNewThread={handleNewThread}
        onDeleteThread={handleDeleteThread}
      />

      {/* Main Responsive Workspace */}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-slate-950">
        {/* Interactive Antigravity Particle Background */}
        <div className="pointer-events-none absolute inset-0 z-0">
          <Antigravity
            count={950}
            lightMode={false}
            opacity={0.62}
            interactive={true}
            clickRipple={true}
            autoAnimate={true}
            colorMode="flow"
          />
        </div>

        {/* Slim Top Header Bar */}
        <header className="relative z-10 flex h-14 shrink-0 items-center justify-between border-b border-white/10 bg-slate-950/45 px-3 backdrop-blur-xl sm:px-5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen((o) => !o)}
              className="rounded-xl p-2 text-slate-300 transition hover:bg-white/10 hover:text-white cursor-pointer"
              aria-label="Toggle sidebar"
            >
              <PanelLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5">
              <span className="font-display text-sm font-bold tracking-tight text-white">
                BriefReady
              </span>
              <span className="glass-pill hidden rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-slate-200 sm:inline-block">
                {activeModel?.name}
              </span>
            </div>
          </div>

          {activeThread && (
            <button
              type="button"
              onClick={handleNewThread}
              className="glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              New
            </button>
          )}
        </header>

        {/* Scrollable Conversation Area */}
        <main className="panel-scroll relative z-10 flex-1 overflow-y-auto px-4 py-6 sm:px-6">
          {!activeThread ? (
            /* Empty / Welcome State (Centered like ChatGPT & Antigravity) */
            <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center py-8 text-center">
              <GlassIcons
                items={[
                  {
                    id: 'spark',
                    icon: <Sparkles className="h-5 w-5" />,
                    label: 'BriefReady',
                    color: 'indigo',
                  },
                ]}
                size={54}
                gap={0}
                columns={1}
                theme="dark"
                labels="none"
                plate="tilt"
                hover="float"
              />

              <SplitText
                text="What client request are we reviewing?"
                tag="h1"
                className="font-display mt-6 text-3xl font-bold tracking-tight text-white sm:text-4xl"
                splitType="chars"
                effect="rise"
                trigger="load"
                delay={28}
                duration={0.85}
                hoverEffect="lift"
              />
              <SplitText
                text="Paste any message from WhatsApp, Slack, or email. BriefReady separates confirmed facts, unclear wording, and missing decisions."
                tag="p"
                className="mt-3 max-w-lg text-[14.5px] leading-relaxed text-slate-300/90"
                splitType="words"
                effect="fade"
                trigger="load"
                delay={35}
                duration={0.7}
              />

              {/* Quick Sample GlassIcons */}
              <div className="mt-8">
                <GlassIcons
                  items={[
                    {
                      id: SAMPLE_REQUESTS[0].id,
                      icon: <ShoppingBag className="h-6 w-6" />,
                      label: 'E-Commerce',
                      color: 'blue',
                      onClick: () => setInput(SAMPLE_REQUESTS[0].text),
                    },
                    {
                      id: SAMPLE_REQUESTS[1].id,
                      icon: <Globe className="h-6 w-6" />,
                      label: 'Quick Site',
                      color: 'purple',
                      onClick: () => setInput(SAMPLE_REQUESTS[1].text),
                    },
                    {
                      id: SAMPLE_REQUESTS[2].id,
                      icon: <Rocket className="h-6 w-6" />,
                      label: 'Startup App',
                      color: 'teal',
                      onClick: () => setInput(SAMPLE_REQUESTS[2].text),
                    },
                  ]}
                  size={62}
                  gap={44}
                  columns={3}
                  theme="dark"
                  labels="always"
                  plate="tilt"
                  hover="press"
                />
              </div>
            </div>
          ) : (
            /* Active Conversation Thread */
            <div className="mx-auto max-w-4xl space-y-8 pb-6">
              {activeThread.exchanges.map((exchange) => (
                <AssistantResponseCard
                  key={exchange.id}
                  exchange={exchange}
                  onChangeBrief={(val) =>
                    updateExchange(exchange.id, (ex) => ({
                      ...ex,
                      projectBrief: val,
                    }))
                  }
                  onToggleDeliverable={(dId) =>
                    updateExchange(exchange.id, (ex) => ({
                      ...ex,
                      deliverables: ex.deliverables.map((d) =>
                        d.id === dId ? { ...d, checked: !d.checked } : d
                      ),
                    }))
                  }
                  onAddDeliverable={(title) =>
                    updateExchange(exchange.id, (ex) => ({
                      ...ex,
                      deliverables: [
                        ...ex.deliverables,
                        { id: `d-custom-${Date.now()}`, title, checked: false },
                      ],
                    }))
                  }
                  onToggleQuestion={(qId) =>
                    updateExchange(exchange.id, (ex) => ({
                      ...ex,
                      questions: ex.questions.map((q) =>
                        q.id === qId ? { ...q, selected: !q.selected } : q
                      ),
                    }))
                  }
                  onUpdateQuestionText={(qId, text) =>
                    updateExchange(exchange.id, (ex) => ({
                      ...ex,
                      questions: ex.questions.map((q) =>
                        q.id === qId ? { ...q, question: text } : q
                      ),
                    }))
                  }
                  onRegenerate={() => runAnalysis(exchange.userMessage, exchange.id)}
                  isRegenerating={isLoading}
                />
              ))}

              {/* Live Thinking Indicator */}
              {isLoading && (
                <div className="flex items-center gap-3">
                  <div className="glass-pill flex h-8 w-8 items-center justify-center rounded-full">
                    <Sparkles className="h-4 w-4 animate-pulse text-sky-300" />
                  </div>
                  <div className="glass-card flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-medium text-slate-200">
                    <span>Analyzing with {activeModel?.name}...</span>
                  </div>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>
          )}
        </main>

        {/* Floating Bottom Composer */}
        <div className="relative z-10 shrink-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-transparent px-3 pt-2 pb-3 sm:px-6 sm:pb-4">
          {error && (
            <div className="mx-auto mb-2 flex max-w-3xl items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/80 px-3.5 py-2 text-xs text-rose-200 backdrop-blur-md">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <ComposerBar
            value={input}
            onChange={(val) => {
              setInput(val);
              if (error) setError(null);
            }}
            onSubmit={() => runAnalysis(input)}
            isLoading={isLoading}
            models={models}
            selectedModelId={selectedModelId}
            onSelectModel={setSelectedModelId}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
