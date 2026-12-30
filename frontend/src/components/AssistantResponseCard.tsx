import { useMemo, useState } from 'react';
import { Check, Copy, FileText, MessageSquare, RefreshCw, Sparkles } from 'lucide-react';
import type { BriefExchange } from '../types/brief';
import {
  formatBriefForCopy,
  formatFullPackageForCopy,
  formatQuestionsForCopy,
} from '../utils/formatters';
import { ClassificationPanels } from './ClassificationPanels';
import { DeliverablesAndQuestionsPanel } from './DeliverablesAndQuestionsPanel';
import { EditableBriefPanel } from './EditableBriefPanel';
import GlassIcons from './GlassIcons';
import LiquidDrag from './LiquidDrag';
import type { LiquidDragItem } from './LiquidDrag';
import { OriginalRequestPanel } from './OriginalRequestPanel';

interface AssistantResponseCardProps {
  exchange: BriefExchange;
  onChangeBrief: (value: string) => void;
  onToggleDeliverable: (id: string) => void;
  onAddDeliverable: (title: string) => void;
  onToggleQuestion: (id: string) => void;
  onUpdateQuestionText: (id: string, text: string) => void;
  onRegenerate: () => void;
  isRegenerating: boolean;
}

const SLIDE_TABS = ['review', 'brief', 'questions'] as const;

function makeSvgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export function AssistantResponseCard({
  exchange,
  onChangeBrief,
  onToggleDeliverable,
  onAddDeliverable,
  onToggleQuestion,
  onUpdateQuestionText,
  onRegenerate,
  isRegenerating,
}: AssistantResponseCardProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [activeQuote, setActiveQuote] = useState<string | null>(null);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [copiedQuestions, setCopiedQuestions] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);

  const activeTab = SLIDE_TABS[slideIndex] ?? 'review';

  const sliderItems = useMemo<LiquidDragItem[]>(() => {
    const cCount = exchange.analysis.confirmed.length;
    const uCount = exchange.analysis.unclear.length;
    const mCount = exchange.analysis.missing.length;
    const qCount = exchange.questions.length;
    const dCount = exchange.deliverables.length;

    const reviewSvg = makeSvgDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="420" height="220" viewBox="0 0 420 220">
        <rect x="20" y="34" width="116" height="148" rx="22" fill="#ffffff" fill-opacity="0.92"/>
        <circle cx="52" cy="70" r="10" fill="#10b981"/>
        <text x="42" y="128" font-family="Inter, Arial, sans-serif" font-size="38" font-weight="800" fill="#064e3b">${cCount}</text>
        <text x="42" y="156" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="600" fill="#047857">Confirmed</text>

        <rect x="152" y="34" width="116" height="148" rx="22" fill="#ffffff" fill-opacity="0.92"/>
        <circle cx="184" cy="70" r="10" fill="#f59e0b"/>
        <text x="174" y="128" font-family="Inter, Arial, sans-serif" font-size="38" font-weight="800" fill="#78350f">${uCount}</text>
        <text x="174" y="156" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="600" fill="#b45309">Unclear</text>

        <rect x="284" y="34" width="116" height="148" rx="22" fill="#ffffff" fill-opacity="0.92"/>
        <circle cx="316" cy="70" r="10" fill="#f43f5e"/>
        <text x="306" y="128" font-family="Inter, Arial, sans-serif" font-size="38" font-weight="800" fill="#881337">${mCount}</text>
        <text x="306" y="156" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="600" fill="#be123c">Missing</text>
      </svg>
    `);

    const briefSvg = makeSvgDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="420" height="220" viewBox="0 0 420 220">
        <rect x="52" y="24" width="316" height="172" rx="24" fill="#ffffff" fill-opacity="0.94"/>
        <rect x="82" y="54" width="130" height="14" rx="7" fill="#312e81"/>
        <rect x="82" y="84" width="256" height="10" rx="5" fill="#c7d2fe"/>
        <rect x="82" y="106" width="224" height="10" rx="5" fill="#c7d2fe"/>
        <rect x="82" y="128" width="188" height="10" rx="5" fill="#e0e7ff"/>
        <rect x="82" y="154" width="112" height="20" rx="10" fill="#10b981" fill-opacity="0.18"/>
        <text x="98" y="168" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="700" fill="#047857">Editable Draft</text>
      </svg>
    `);

    const questionsSvg = makeSvgDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="420" height="220" viewBox="0 0 420 220">
        <rect x="34" y="34" width="166" height="148" rx="22" fill="#ffffff" fill-opacity="0.94"/>
        <text x="58" y="114" font-family="Inter, Arial, sans-serif" font-size="44" font-weight="800" fill="#78350f">${qCount}</text>
        <text x="58" y="148" font-family="Inter, Arial, sans-serif" font-size="15" font-weight="600" fill="#92400e">Client Questions</text>

        <rect x="220" y="34" width="166" height="148" rx="22" fill="#ffffff" fill-opacity="0.94"/>
        <text x="244" y="114" font-family="Inter, Arial, sans-serif" font-size="44" font-weight="800" fill="#065f46">${dCount}</text>
        <text x="244" y="148" font-family="Inter, Arial, sans-serif" font-size="15" font-weight="600" fill="#047857">Deliverables</text>
      </svg>
    `);

    return [
      {
        title: 'Review',
        image: reviewSvg,
        background: '#b7dfe7',
        color: '#0d2630',
        imageScale: 1.05,
        alt: `${cCount} confirmed, ${uCount} unclear, ${mCount} missing`,
      },
      {
        title: 'Project Brief',
        image: briefSvg,
        background: '#c7cfee',
        color: '#171a2a',
        imageScale: 1.05,
        alt: 'Editable project brief',
      },
      {
        title: 'Questions',
        image: questionsSvg,
        background: '#f4d0b1',
        color: '#301c15',
        imageScale: 1.05,
        alt: `${qCount} client questions and ${dCount} deliverables`,
      },
    ];
  }, [exchange.analysis, exchange.deliverables.length, exchange.questions.length]);

  const copyText = async (
    text: string,
    setter: React.Dispatch<React.SetStateAction<boolean>>
  ) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setter(true);
    window.setTimeout(() => setter(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* User Message Bubble */}
      <div className="flex justify-end">
        <div className="glass-card max-w-[88%] rounded-3xl px-5 py-3.5 text-[14.5px] leading-relaxed text-white sm:max-w-[78%]">
          <p className="whitespace-pre-wrap">{exchange.userMessage}</p>
        </div>
      </div>

      {/* Assistant Response — Frosted Glassy Card Container */}
      <div className="flex items-start gap-3">
        <div className="glass-pill mt-1 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full text-sky-300 sm:flex">
          <Sparkles className="h-4 w-4" />
        </div>

        <div className="glass-card min-w-0 flex-1 space-y-5 rounded-[28px] p-4 sm:p-6">
          {/* Highlighted Verbatim Message */}
          <OriginalRequestPanel
            analysis={exchange.analysis}
            activeQuote={activeQuote}
            onHoverQuote={setActiveQuote}
          />

          {/* LiquidDrag Interactive Response Slider */}
          <div className="glass-card overflow-hidden rounded-3xl">
            <LiquidDrag
              items={sliderItems}
              initialIndex={0}
              onIndexChange={setSlideIndex}
              titleSize={0.92}
              imageSize={0.9}
              fontFamily="Inter, Helvetica Neue, Arial, sans-serif"
              fontWeight={700}
              ariaLabel="Response view slider"
              style={{ height: '190px' }}
            />
          </div>

          {/* Slide Hint + GlassIcons Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 py-1">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>Drag slider or use arrows</span>
              <span className="text-slate-600">·</span>
              <span className="font-semibold text-slate-100">
                {sliderItems[slideIndex]?.title}
              </span>
            </div>

            <GlassIcons
              items={[
                {
                  id: 'rerun',
                  icon: (
                    <RefreshCw
                      className={`h-4 w-4 ${isRegenerating ? 'animate-spin' : ''}`}
                    />
                  ),
                  label: 'Re-run',
                  color: 'purple',
                  onClick: () => {
                    if (!isRegenerating) onRegenerate();
                  },
                },
                {
                  id: 'copy-brief',
                  icon: copiedBrief ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <FileText className="h-4 w-4" />
                  ),
                  label: copiedBrief ? 'Copied' : 'Brief',
                  color: 'blue',
                  onClick: () =>
                    copyText(
                      formatBriefForCopy(exchange.projectBrief, exchange.deliverables),
                      setCopiedBrief
                    ),
                },
                {
                  id: 'copy-questions',
                  icon: copiedQuestions ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <MessageSquare className="h-4 w-4" />
                  ),
                  label: copiedQuestions ? 'Copied' : 'Questions',
                  color: 'orange',
                  onClick: () =>
                    copyText(
                      formatQuestionsForCopy(exchange.questions),
                      setCopiedQuestions
                    ),
                },
                {
                  id: 'copy-all',
                  icon: copiedAll ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  ),
                  label: copiedAll ? 'Copied' : 'Copy All',
                  color: 'green',
                  onClick: () =>
                    copyText(
                      formatFullPackageForCopy(
                        exchange.analysis.original_request,
                        exchange.projectBrief,
                        exchange.deliverables,
                        exchange.questions
                      ),
                      setCopiedAll
                    ),
                },
              ]}
              size={38}
              gap={18}
              columns={4}
              theme="dark"
              labels="hover"
              plate="tilt"
              hover="press"
              intro={false}
            />
          </div>

          {/* Active Section synced with LiquidDrag slider */}
          {activeTab === 'review' && (
            <ClassificationPanels
              analysis={exchange.analysis}
              activeQuote={activeQuote}
              onHoverQuote={setActiveQuote}
            />
          )}

          {activeTab === 'brief' && (
            <EditableBriefPanel
              projectBrief={exchange.projectBrief}
              onChangeBrief={onChangeBrief}
              onCopyBrief={() =>
                copyText(
                  formatBriefForCopy(exchange.projectBrief, exchange.deliverables),
                  setCopiedBrief
                )
              }
              copiedBrief={copiedBrief}
            />
          )}

          {activeTab === 'questions' && (
            <DeliverablesAndQuestionsPanel
              deliverables={exchange.deliverables}
              questions={exchange.questions}
              onToggleDeliverable={onToggleDeliverable}
              onAddDeliverable={onAddDeliverable}
              onToggleQuestion={onToggleQuestion}
              onUpdateQuestionText={onUpdateQuestionText}
              onCopyQuestions={() =>
                copyText(formatQuestionsForCopy(exchange.questions), setCopiedQuestions)
              }
              copiedQuestions={copiedQuestions}
            />
          )}
        </div>
      </div>
    </div>
  );
}
