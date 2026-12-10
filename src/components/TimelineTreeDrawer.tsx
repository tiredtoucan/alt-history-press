'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  X,
  GitBranch,
  Globe2,
  Eye,
  ArrowUp,
  Plus,
  Sparkles,
  ChevronRight,
  Clock,
} from 'lucide-react';
import type { Edition } from '@/types/newspaper';

export interface TimelineTreeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeEdition: Edition;
  timelineTree: Edition[];
  recentEditions: Edition[];
  featuredRoots: Edition[];
  onSelectEdition: (edition: Edition) => void;
  onOpenComposer: () => void;
}

interface TreeNode {
  edition: Edition;
  children: TreeNode[];
}

function formatYear(year: number): string {
  if (year < 0) return `${Math.abs(year)} BC`;
  if (year > 0 && year < 1000) return `${year} AD`;
  return String(year);
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diffMs) || diffMs < 60_000) return 'just now';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function buildHierarchy(editions: Edition[]): TreeNode[] {
  const map = new Map<string, TreeNode>();
  for (const ed of editions) {
    map.set(ed.id, { edition: ed, children: [] });
  }

  const roots: TreeNode[] = [];
  for (const ed of editions) {
    const node = map.get(ed.id)!;
    if (ed.parent_edition_id && map.has(ed.parent_edition_id)) {
      map.get(ed.parent_edition_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const sortTree = (nodes: TreeNode[]) => {
    nodes.sort((a, b) => a.edition.edition_year - b.edition.edition_year);
    for (const n of nodes) sortTree(n.children);
  };
  sortTree(roots);
  return roots;
}

export function TimelineTreeDrawer({
  isOpen,
  onClose,
  activeEdition,
  timelineTree,
  recentEditions,
  featuredRoots,
  onSelectEdition,
  onOpenComposer,
}: TimelineTreeDrawerProps) {
  const [activeTab, setActiveTab] = useState<'tree' | 'archive'>('tree');
  const [archiveFilter, setArchiveFilter] = useState<'all' | 'roots'>('all');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const treeRoots = useMemo(() => buildHierarchy(timelineTree), [timelineTree]);

  const rootEdition = useMemo(
    () =>
      timelineTree.find((e) => e.parent_edition_id === null) ??
      timelineTree[0] ??
      activeEdition,
    [timelineTree, activeEdition]
  );

  const archiveList = useMemo(() => {
    const merged = new Map<string, Edition>();
    for (const ed of recentEditions) merged.set(ed.id, ed);
    for (const ed of featuredRoots) {
      if (!merged.has(ed.id)) merged.set(ed.id, ed);
    }
    const list = Array.from(merged.values()).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    return archiveFilter === 'roots'
      ? list.filter((e) => e.parent_edition_id === null)
      : list;
  }, [recentEditions, featuredRoots, archiveFilter]);

  if (!isOpen) return null;

  const renderNode = (node: TreeNode, level = 0) => {
    const { edition, children } = node;
    const isActive = edition.id === activeEdition.id;
    const storyCount = Array.isArray(edition.stories) ? edition.stories.length : 0;
    const unexploredCount = Math.max(0, storyCount - children.length);

    return (
      <div key={edition.id} className={level > 0 ? 'ml-4 sm:ml-6 pl-3 sm:pl-4 border-l-2 border-[#1A1612]/25 relative' : ''}>
        {level > 0 && (
          <span
            aria-hidden="true"
            className="absolute -left-[2px] top-6 w-3 sm:w-4 h-[2px] bg-[#1A1612]/25"
          />
        )}

        <button
          type="button"
          onClick={() => {
            onSelectEdition(edition);
            onClose();
          }}
          className={`w-full text-left p-3 mb-2.5 transition-all cursor-pointer border ${
            isActive
              ? 'bg-[#191512] text-[#F8F3E8] border-[#9B1C1C] shadow-md ring-1 ring-[#9B1C1C]/60'
              : 'bg-[#FBF7EE] text-[#1A1612] border-[#1A1612]/20 hover:border-[#1A1612] hover:bg-white'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 tabular-nums ${
                  isActive
                    ? 'bg-[#9B1C1C] text-white'
                    : edition.depth === 0
                    ? 'bg-[#1A1612] text-[#F6F0E4]'
                    : 'bg-[#E8DFCE] text-[#2A231C]'
                }`}
              >
                {edition.depth === 0 ? 'ROOT · GEN 0' : `GEN ${edition.depth}`}
              </span>
              <span
                className={`font-[family-name:var(--font-mono)] text-[11px] font-semibold tabular-nums ${
                  isActive ? 'text-amber-300' : 'text-[#8A2C17]'
                }`}
              >
                {formatYear(edition.edition_year)}
              </span>
              {isActive && (
                <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-[0.14em] text-emerald-300">
                  ● Reading
                </span>
              )}
            </div>

            <div
              className={`flex items-center gap-2.5 font-[family-name:var(--font-mono)] text-[10px] tabular-nums ${
                isActive ? 'text-[#D6CBB8]' : 'text-[#5C5247]'
              }`}
            >
              <span className="inline-flex items-center gap-0.5" title="Upvotes">
                <ArrowUp className="w-3 h-3" />
                {edition.upvotes_count}
              </span>
              <span className="inline-flex items-center gap-0.5" title="Archive Views">
                <Eye className="w-3 h-3" />
                {edition.views_count}
              </span>
            </div>
          </div>

          <p
            className={`mt-1.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.12em] truncate ${
              isActive ? 'text-[#C8BCA8]' : 'text-[#6A5F52]'
            }`}
          >
            {edition.masthead} · {edition.edition_date}
          </p>

          <h4 className="mt-0.5 font-[family-name:var(--font-headline)] text-sm sm:text-[15px] font-bold leading-snug line-clamp-2">
            {edition.lead_headline}
          </h4>

          <div className="mt-2 flex items-center justify-between text-[10px] font-[family-name:var(--font-mono)]">
            <span className={isActive ? 'text-[#BDB09B]' : 'text-[#6D6254]'}>
              {children.length > 0
                ? `${children.length} printed ${children.length === 1 ? 'future' : 'futures'}`
                : 'Leaf edition'}
              {unexploredCount > 0 ? ` · ${unexploredCount} open leads` : ''}
            </span>
            <span
              className={`inline-flex items-center gap-0.5 uppercase tracking-wider font-semibold ${
                isActive ? 'text-amber-300' : 'text-[#8A2C17]'
              }`}
            >
              <span>{isActive ? 'Active' : 'Open'}</span>
              <ChevronRight className="w-3 h-3" />
            </span>
          </div>
        </button>

        {children.length > 0 && (
          <div className="mt-1">{children.map((child) => renderNode(child, level + 1))}</div>
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Multiverse Chronicle Tree"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="relative w-full max-w-lg h-full bg-[#F5EFE2] text-[#1A1612] border-l-2 border-[#1A1612] shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-5 pt-5 pb-3 border-b-2 border-[#1A1612]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.18em] text-[#8A2C17] font-semibold">
                Supabase Postgres Chronicle Graph
              </p>
              <h2 className="mt-0.5 font-[family-name:var(--font-headline)] text-2xl font-extrabold tracking-tight">
                Multiverse Chronicle Tree
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 border border-[#1A1612]/25 hover:border-[#1A1612] hover:bg-[#1A1612] hover:text-[#F5EFE2] transition-colors cursor-pointer"
              aria-label="Close Chronicle Tree drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Tabs */}
          <div className="mt-4 grid grid-cols-2 gap-1.5 p-1 bg-[#E7DEC9] border border-[#1A1612]/20">
            <button
              type="button"
              onClick={() => setActiveTab('tree')}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
                activeTab === 'tree'
                  ? 'bg-[#1A1612] text-[#F5EFE2]'
                  : 'text-[#3A3229] hover:bg-[#DDD1B7]'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Active Tree ({timelineTree.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('archive')}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
                activeTab === 'archive'
                  ? 'bg-[#1A1612] text-[#F5EFE2]'
                  : 'text-[#3A3229] hover:bg-[#DDD1B7]'
              }`}
            >
              <Globe2 className="w-3.5 h-3.5" />
              <span>All Timelines ({archiveList.length})</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {activeTab === 'tree' ? (
            <div>
              {/* Root Divergence Summary Banner */}
              <div className="mb-4 p-3.5 bg-[#EDE4D0] border border-[#1A1612]/30">
                <div className="flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#8A2C17] font-semibold">
                  <Sparkles className="w-3 h-3" />
                  <span>Point of Divergence · {rootEdition.divergence_date}</span>
                </div>
                <p className="mt-1 font-[family-name:var(--font-body)] text-sm italic leading-snug text-[#251E17]">
                  “{rootEdition.divergence_event}”
                </p>
              </div>

              {/* Hierarchical Tree Nodes */}
              <div>{treeRoots.map((rootNode) => renderNode(rootNode, 0))}</div>
            </div>
          ) : (
            <div>
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.14em] text-[#5C5247]">
                  Discover timelines printed by visitors worldwide
                </p>
                <div className="inline-flex border border-[#1A1612]/25 bg-[#EDE4D0]">
                  <button
                    type="button"
                    onClick={() => setArchiveFilter('all')}
                    className={`px-2 py-1 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider cursor-pointer ${
                      archiveFilter === 'all'
                        ? 'bg-[#1A1612] text-[#F5EFE2]'
                        : 'text-[#3F372E]'
                    }`}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    onClick={() => setArchiveFilter('roots')}
                    className={`px-2 py-1 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider cursor-pointer ${
                      archiveFilter === 'roots'
                        ? 'bg-[#1A1612] text-[#F5EFE2]'
                        : 'text-[#3F372E]'
                    }`}
                  >
                    Roots
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {archiveList.map((ed) => {
                  const isActive = ed.id === activeEdition.id;
                  return (
                    <button
                      key={ed.id}
                      type="button"
                      onClick={() => {
                        onSelectEdition(ed);
                        onClose();
                      }}
                      className={`w-full text-left p-3 border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#191512] text-[#F8F3E8] border-[#9B1C1C]'
                          : 'bg-[#FBF7EE] text-[#1A1612] border-[#1A1612]/20 hover:border-[#1A1612] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-[family-name:var(--font-mono)] text-[10px]">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-1.5 py-0.5 uppercase font-bold ${
                              ed.depth === 0
                                ? isActive
                                  ? 'bg-[#9B1C1C] text-white'
                                  : 'bg-[#1A1612] text-[#F5EFE2]'
                                : isActive
                                ? 'bg-[#332B24] text-amber-200'
                                : 'bg-[#E8DFCE] text-[#2A231C]'
                            }`}
                          >
                            {ed.depth === 0 ? 'ROOT' : `GEN ${ed.depth}`}
                          </span>
                          <span className={isActive ? 'text-amber-300 font-semibold' : 'text-[#8A2C17] font-semibold'}>
                            {formatYear(ed.edition_year)}
                          </span>
                          <span className={isActive ? 'text-stone-400' : 'text-[#6A5F52]'}>
                            · {ed.divergence_date}
                          </span>
                        </div>
                        <span className={`inline-flex items-center gap-1 ${isActive ? 'text-stone-400' : 'text-[#6A5F52]'}`}>
                          <Clock className="w-2.5 h-2.5" />
                          {formatRelativeTime(ed.created_at)}
                        </span>
                      </div>

                      <h4 className="mt-1.5 font-[family-name:var(--font-headline)] text-sm font-bold leading-snug line-clamp-2">
                        {ed.lead_headline}
                      </h4>
                      <p className={`mt-1 font-[family-name:var(--font-body)] text-xs line-clamp-1 ${isActive ? 'text-stone-300' : 'text-[#5A5045]'}`}>
                        {ed.divergence_event}
                      </p>

                      <div className={`mt-2 flex items-center justify-between font-[family-name:var(--font-mono)] text-[10px] ${isActive ? 'text-stone-300' : 'text-[#6A5F52]'}`}>
                        <span className="truncate max-w-[240px]">{ed.masthead}</span>
                        <span className="inline-flex items-center gap-2.5 shrink-0 tabular-nums">
                          <span className="inline-flex items-center gap-0.5">
                            <ArrowUp className="w-3 h-3" />
                            {ed.upvotes_count}
                          </span>
                          <span className="inline-flex items-center gap-0.5">
                            <Eye className="w-3 h-3" />
                            {ed.views_count}
                          </span>
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="p-4 border-t-2 border-[#1A1612] bg-[#ECE3CE]">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenComposer();
            }}
            className="w-full py-2.5 px-4 bg-[#9B1C1C] hover:bg-[#7F1515] text-white font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Rewrite History · Create New Timeline</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
