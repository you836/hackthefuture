import { useState } from 'react';
import {
  ChevronDown,
  FileText,
  FolderKanban,
  MessageSquare,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { BriefThread } from '../types/brief';
import GlassIcons from './GlassIcons';

interface SidebarProps {
  isOpen: boolean;
  onCloseMobile: () => void;
  threads: BriefThread[];
  activeThreadId: string | null;
  onSelectThread: (id: string) => void;
  onNewThread: () => void;
  onDeleteThread: (id: string) => void;
}

export function Sidebar({
  isOpen,
  onCloseMobile,
  threads,
  activeThreadId,
  onSelectThread,
  onNewThread,
  onDeleteThread,
}: SidebarProps) {
  const [recentOpen, setRecentOpen] = useState(true);

  return (
    <>
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`glass-sidebar fixed inset-y-3 left-3 z-50 flex w-68 shrink-0 flex-col rounded-3xl transition-transform duration-250 ease-out lg:static lg:my-3 lg:ml-3 lg:z-20 lg:h-[calc(100dvh-1.5rem)] ${
          isOpen ? 'translate-x-0' : '-translate-x-[115%] lg:hidden'
        }`}
      >
        {/* GlassSidebar Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <GlassIcons
              items={[
                {
                  id: 'brand',
                  icon: <FileText className="h-3.5 w-3.5" />,
                  label: 'BriefReady',
                  color: 'indigo',
                  onClick: () => {
                    onNewThread();
                    onCloseMobile();
                  },
                },
              ]}
              size={32}
              gap={0}
              columns={1}
              theme="dark"
              labels="none"
              plate="tilt"
              hover="press"
              intro={false}
            />
            <div>
              <span className="font-display block text-sm font-bold tracking-tight text-white">
                BriefReady
              </span>
              <span className="block text-[10px] font-medium tracking-wide text-slate-400">
                Workspace
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-xl p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* GlassSidebarGroup — Primary Actions */}
        <div className="space-y-1 px-3 pt-3 pb-2">
          <button
            type="button"
            onClick={() => {
              onNewThread();
              onCloseMobile();
            }}
            className={`flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-xs font-semibold transition cursor-pointer ${
              activeThreadId === null
                ? 'glass-pill text-white shadow-sm'
                : 'text-slate-300 hover:bg-white/8 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-sky-400" />
              New Brief
            </span>
            <Plus className="h-3.5 w-3.5 text-slate-400" />
          </button>
        </div>

        {/* GlassSidebarGroup — Collapsible Recent Threads */}
        <div className="panel-scroll flex-1 overflow-y-auto px-3 py-2">
          <button
            type="button"
            onClick={() => setRecentOpen((v) => !v)}
            className="flex w-full items-center justify-between rounded-xl px-2 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 transition hover:text-slate-200 cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <FolderKanban className="h-3.5 w-3.5 text-slate-500" />
              Recent Briefs
            </span>
            <span className="flex items-center gap-1.5">
              {threads.length > 0 && (
                <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-200">
                  {threads.length}
                </span>
              )}
              <ChevronDown
                className={`h-3.5 w-3.5 transition ${recentOpen ? '' : '-rotate-90'}`}
              />
            </span>
          </button>

          {recentOpen && (
            <div className="mt-1.5">
              {threads.length === 0 ? (
                <p className="rounded-xl px-2.5 py-2 text-xs leading-relaxed text-slate-500">
                  Your analyzed client requests will appear here.
                </p>
              ) : (
                <ul className="space-y-1">
                  {threads.map((thread) => {
                    const isActive = thread.id === activeThreadId;
                    return (
                      <li key={thread.id} className="group relative">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectThread(thread.id);
                            onCloseMobile();
                          }}
                          className={`flex w-full items-center gap-2.5 rounded-2xl px-3 py-2.5 pr-8 text-left text-xs transition cursor-pointer ${
                            isActive
                              ? 'glass-pill font-semibold text-white'
                              : 'text-slate-400 hover:bg-white/6 hover:text-slate-100'
                          }`}
                        >
                          <MessageSquare className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="truncate">{thread.title}</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteThread(thread.id);
                          }}
                          className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-1 text-slate-500 opacity-0 transition hover:bg-white/10 hover:text-rose-400 group-hover:opacity-100 cursor-pointer"
                          aria-label="Delete thread"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* GlassSidebar Footer */}
        <div className="border-t border-white/10 px-4 py-3">
          <p className="font-display text-xs font-semibold text-slate-200">
            BriefReady
          </p>
          <p className="mt-0.5 text-[10px] tracking-wide text-slate-400">
            No login · No permanent storage
          </p>
        </div>
      </aside>
    </>
  );
}
