'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  X,
  GitBranch,
  Radio,
  Eye,
  ArrowUp,
  Plus,
  ChevronRight,
} from 'lucide-react';
import { LiveWireList, type RealtimeStatus } from '@/components/LiveWireTicker';
import type { Edition } from '@/types/newspaper';

export interface TimelineTreeDrawerProps {
  isOpen: boolean;
  initialTab?: 'tree' | 'archive';
  onClose: () => void;
  activeEdition: Edition;
  timelineTree: Edition[];
  wireEditions: Edition[];
  featuredRoots: Edition[];
  onlineReaders: number;
  realtimeStatus: RealtimeStatus;
  freshIds: Set<string>;
  totalEditionsCount: number;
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
  initialTab = 'tree',
  onClose,
  activeEdition,
  timelineTree,
  wireEditions,
  featuredRoots,
  onlineReaders,
  realtimeStatus,
  freshIds,
  totalEditionsCount,
  onSelectEdition,
  onOpenComposer,
}: TimelineTreeDrawerProps) {
  const [activeTab, setActiveTab] = useState<'tree' | 'archive'>(initialTab);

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

  if (!isOpen) return null;

  const renderNode = (node: TreeNode, level = 0) => {
    const { edition, children } = node;
    const isActive = edition.id === activeEdition.id;

    return (
      <div
        key={edition.id}
        className={
          level > 0
            ? 'ml-4 sm:ml-5 pl-3 sm:pl-4 border-l border-[var(--rule-hairline)] relative'
            : ''
        }
      >
        {level > 0 && (
          <span
            aria-hidden="true"
            className="absolute -left-px top-6 w-3 sm:w-4 h-px bg-[var(--rule-hairline)]"
          />
        )}

        <button
          type="button"
          onClick={() => {
            onSelectEdition(edition);
            onClose();
          }}
          className={`w-full text-left p-3 mb-2.5 transition-colors cursor-pointer border ${
            isActive
              ? 'bg-[var(--ink-primary)] text-[var(--paper-bg)] border-[var(--accent)]'
              : 'bg-[var(--paper-elevated)] text-[var(--ink-primary)] border-[var(--rule-hairline)] hover:border-[var(--rule-strong)]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 tabular-nums ${
                  isActive
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : edition.depth === 0
                    ? 'bg-[var(--ink-primary)] text-[var(--paper-bg)]'
                    : 'bg-[var(--paper-inset)] text-[var(--ink-secondary)]'
                }`}
              >
                {edition.depth === 0 ? 'Origin' : `Branch · Gen ${edition.depth}`}
              </span>
              <span
                className={`font-[family-name:var(--font-mono)] text-[11px] font-semibold tabular-nums ${
                  isActive ? 'text-amber-300' : 'text-[var(--accent)]'
                }`}
              >
                {formatYear(edition.edition_year)}
              </span>
            </div>

            <div
              className={`flex items-center gap-2.5 font-[family-name:var(--font-mono)] text-[10px] tabular-nums ${
                isActive ? 'text-stone-300' : 'text-[var(--ink-muted)]'
              }`}
            >
              <span className="inline-flex items-center gap-0.5" title="Upvotes">
                <ArrowUp className="w-3 h-3" />
                {edition.upvotes_count}
              </span>
              <span className="inline-flex items-center gap-0.5" title="Views">
                <Eye className="w-3 h-3" />
                {edition.views_count}
              </span>
            </div>
          </div>

          <p
            className={`mt-1.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.12em] truncate ${
              isActive ? 'text-stone-300' : 'text-[var(--ink-muted)]'
            }`}
          >
            {edition.masthead} · {edition.edition_date}
          </p>

          <h4 className="mt-0.5 font-[family-name:var(--font-headline)] text-sm sm:text-[15px] font-bold leading-snug line-clamp-2">
            {edition.lead_headline}
          </h4>

          <div className="mt-2 flex items-center justify-between text-[10px] font-[family-name:var(--font-mono)]">
            <span className={isActive ? 'text-stone-300' : 'text-[var(--ink-muted)]'}>
              {isActive
                ? 'Currently reading'
                : children.length > 0
                ? `${children.length} printed ${children.length === 1 ? 'edition' : 'editions'}`
                : 'Open edition'}
            </span>
            <span
              className={`inline-flex items-center gap-0.5 uppercase tracking-wider font-semibold ${
                isActive ? 'text-amber-300' : 'text-[var(--accent)]'
              }`}
            >
              <span>{isActive ? 'Active' : 'Read'}</span>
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
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Archive & Chronicle Tree"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="relative w-full max-w-lg h-full bg-[var(--paper-bg)] text-[var(--ink-primary)] border-l-2 border-[var(--rule-strong)] shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-5 pt-5 pb-3 border-b border-[var(--rule-strong)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.18em] text-[var(--accent)] font-semibold">
                The Alternate Press · Archive
              </p>
              <h2 className="mt-0.5 font-[family-name:var(--font-headline)] text-2xl font-black tracking-tight">
                {activeTab === 'tree' ? 'Chronicle Tree' : 'Live Wire Archive'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 border border-[var(--rule-hairline)] hover:border-[var(--rule-strong)] hover:bg-[var(--ink-primary)] hover:text-[var(--paper-bg)] transition-colors cursor-pointer"
              aria-label="Close drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Tabs */}
          <div className="mt-4 grid grid-cols-2 gap-1 p-1 bg-[var(--paper-inset)] border border-[var(--rule-hairline)]">
            <button
              type="button"
              onClick={() => setActiveTab('tree')}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
                activeTab === 'tree'
                  ? 'bg-[var(--ink-primary)] text-[var(--paper-bg)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>This Timeline ({timelineTree.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('archive')}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
                activeTab === 'archive'
                  ? 'bg-[var(--ink-primary)] text-[var(--paper-bg)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Live Archive ({totalEditionsCount})</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {activeTab === 'tree' ? (
            <div>
              <div className="mb-4 p-3.5 bg-[var(--paper-inset)] border-l-2 border-[var(--accent)]">
                <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[var(--accent)] font-semibold">
                  Point of Divergence · {rootEdition.divergence_date}
                </p>
                <p className="mt-1 font-[family-name:var(--font-body)] text-sm italic leading-snug text-[var(--ink-secondary)]">
                  “{rootEdition.divergence_event}”
                </p>
              </div>

              <div>{treeRoots.map((rootNode) => renderNode(rootNode, 0))}</div>
            </div>
          ) : (
            <LiveWireList
              editions={wireEditions}
              featuredRoots={featuredRoots}
              activeEditionId={activeEdition.id}
              onlineReaders={onlineReaders}
              realtimeStatus={realtimeStatus}
              freshIds={freshIds}
              totalEditionsCount={totalEditionsCount}
              onSelectEdition={(ed) => {
                onSelectEdition(ed);
                onClose();
              }}
            />
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--rule-strong)] bg-[var(--paper-inset)]">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenComposer();
            }}
            className="w-full py-2.5 px-4 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Rewrite History · Start a New Timeline</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
