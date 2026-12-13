"use client";

import {
  Sparkles,
  Database,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Plus,
  Trash2,
  Search,
  BookOpen,
  X,
  EyeOff,
  Loader2,
} from "lucide-react";
import { useAdminAiKnowledge } from "@/hooks/admin/useAdminRag";

const GAP_REASON_LABELS = {
  no_match: { label: "No Match", cls: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300" },
  low_confidence: { label: "Low Score", cls: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300" },
  llm_uncertain: { label: "AI Uncertain", cls: "bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300" },
  user_thumbs_down: { label: "User Flagged 👎", cls: "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300" },
};

export default function AdminAiKnowledgePage() {
  const {
    activeTab,
    setActiveTab,
    stats,
    gaps,
    knowledge,
    gapStatus,
    setGapStatus,
    search,
    setSearch,
    loading,
    reindexing,
    resolvingGap,
    setResolvingGap,
    resolveAnswer,
    setResolveAnswer,
    resolveCategory,
    setResolveCategory,
    draftNote,
    setDraftNote,
    draftingAi,
    submitting,
    showAddModal,
    setShowAddModal,
    newTitle,
    setNewTitle,
    newContent,
    setNewContent,
    newCategory,
    setNewCategory,
    handleAiDraftGap,
    handleReindex,
    handleResolveSubmit,
    handleIgnoreGap,
    handleAddKnowledge,
    handleDeleteKnowledge,
  } = useAdminAiKnowledge();

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-[11px] font-semibold text-brand mb-2">
            <Sparkles className="size-3.5" />
            RAG KNOWLEDGE ENGINE
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            AI Knowledge Base &amp; Unanswered Logs
          </h1>
          <p className="text-sm text-ink-muted">
            Review questions the AI Advisor couldn&apos;t answer and train Qdrant with verified Mentora answers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex h-10 items-center gap-2 rounded-[12px] border border-border bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand cursor-pointer"
          >
            <Plus className="size-4" />
            Add FAQ Entry
          </button>
          <button
            type="button"
            onClick={handleReindex}
            disabled={reindexing}
            className="inline-flex h-10 items-center gap-2 rounded-[12px] bg-brand px-4 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`size-4 ${reindexing ? "animate-spin" : ""}`} />
            {reindexing ? "Indexing..." : "Re-index Catalog & Docs"}
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[18px] border border-border bg-surface p-5">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">Qdrant Vectors</span>
            <Database className="size-4 text-brand" />
          </div>
          <p className="mt-2 text-2xl font-bold text-ink">
            {stats?.qdrant?.pointsCount?.toLocaleString() ?? "—"}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {stats?.qdrant?.available ? (
              <span className="text-brand-success font-medium">● Connected ({stats.qdrant.collection})</span>
            ) : (
              <span className="text-brand-danger font-medium">● Offline (start Qdrant in Docker)</span>
            )}
          </p>
        </div>

        <div className="rounded-[18px] border border-border bg-surface p-5">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">Open Gaps</span>
            <AlertCircle className="size-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-ink">{stats?.openGaps ?? 0}</p>
          <p className="mt-1 text-xs text-ink-muted">Questions waiting for an Admin answer</p>
        </div>

        <div className="rounded-[18px] border border-border bg-surface p-5">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">Resolved Gaps</span>
            <CheckCircle2 className="size-4 text-brand-success" />
          </div>
          <p className="mt-2 text-2xl font-bold text-ink">{stats?.resolvedGaps ?? 0}</p>
          <p className="mt-1 text-xs text-ink-muted">Converted into live AI knowledge</p>
        </div>

        <div className="rounded-[18px] border border-border bg-surface p-5">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">Custom Q&amp;A Entries</span>
            <BookOpen className="size-4 text-brand-cyan" />
          </div>
          <p className="mt-2 text-2xl font-bold text-ink">{stats?.knowledgeCount ?? 0}</p>
          <p className="mt-1 text-xs text-ink-muted">Plus 7 core Mentora platform docs</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("gaps")}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "gaps"
              ? "bg-brand text-brand-foreground"
              : "bg-soft text-ink-muted hover:text-ink"
          }`}
        >
          Unanswered &amp; Flagged Logs ({stats?.openGaps ?? 0})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("knowledge")}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "knowledge"
              ? "bg-brand text-brand-foreground"
              : "bg-soft text-ink-muted hover:text-ink"
          }`}
        >
          Custom Knowledge Entries ({knowledge.length})
        </button>
      </div>

      {/* Tab 1: Unanswered & Flagged Questions */}
      {activeTab === "gaps" && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              {["open", "resolved", "ignored", "all"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setGapStatus(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    gapStatus === st
                      ? "bg-brand-tint text-brand"
                      : "bg-surface border border-border text-ink-muted hover:text-ink"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-ink-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search logged questions..."
                className="h-9 w-full rounded-[10px] border border-border bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12 text-ink-muted">
              <Loader2 className="size-5 animate-spin mr-2" />
              Loading unanswered logs...
            </div>
          ) : gaps.length === 0 ? (
            <div className="rounded-[18px] border border-border bg-surface p-10 text-center">
              <CheckCircle2 className="mx-auto size-10 text-brand-success/70 mb-3" />
              <h3 className="text-base font-semibold text-ink">No {gapStatus} knowledge gaps</h3>
              <p className="mt-1 text-sm text-ink-muted">
                When users ask questions the AI Advisor can&apos;t answer or mark 👎, they appear right here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {gaps.map((gap) => {
                const reasonBadge = GAP_REASON_LABELS[gap.gap_reason] || {
                  label: gap.gap_reason,
                  cls: "bg-soft text-ink-muted",
                };
                return (
                  <div
                    key={gap.id || gap._id}
                    className="flex flex-col justify-between gap-4 rounded-[16px] border border-border bg-surface p-4 md:flex-row md:items-start"
                  >
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${reasonBadge.cls}`}>
                          {reasonBadge.label}
                        </span>
                        <span className="rounded-full bg-soft px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                          Asked {gap.hit_count || 1}×
                        </span>
                        <span className="text-[11.5px] text-ink-muted">
                          Role: {gap.user_role} · Page: {gap.page} · Top score: {(gap.top_score || 0).toFixed(2)}
                        </span>
                      </div>

                      <p className="text-[15px] font-semibold text-ink">
                        &ldquo;{gap.question}&rdquo;
                      </p>

                      {gap.ai_response && (
                        <p className="text-xs text-ink-muted line-clamp-2">
                          <span className="font-semibold text-ink">AI replied:</span> {gap.ai_response}
                        </p>
                      )}

                      {gap.admin_answer && (
                        <p className="rounded-lg bg-brand-tint/40 p-2.5 text-xs text-ink">
                          <span className="font-semibold text-brand">Admin Answer:</span> {gap.admin_answer}
                        </p>
                      )}
                    </div>

                    {gap.status === "open" && (
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAiDraftGap(gap)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-brand/30 bg-brand-tint/60 px-3 text-xs font-semibold text-brand hover:bg-brand hover:text-brand-foreground cursor-pointer"
                        >
                          <Sparkles className="size-3.5" />
                          AI Draft
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setResolvingGap(gap);
                            setResolveAnswer("");
                            setDraftNote("");
                          }}
                          className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-brand px-3.5 text-xs font-semibold text-brand-foreground hover:bg-brand-hover cursor-pointer"
                        >
                          <Sparkles className="size-3.5" />
                          Add Answer &amp; Train AI
                        </button>
                        <button
                          type="button"
                          onClick={() => handleIgnoreGap(gap.id || gap._id)}
                          title="Ignore off-topic question"
                          className="inline-flex h-9 items-center gap-1 rounded-[10px] border border-border bg-canvas px-3 text-xs font-semibold text-ink-muted hover:text-ink cursor-pointer"
                        >
                          <EyeOff className="size-3.5" />
                          Ignore
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Custom Knowledge Base */}
      {activeTab === "knowledge" && (
        <div className="space-y-3">
          {knowledge.length === 0 ? (
            <div className="rounded-[18px] border border-border bg-surface p-10 text-center">
              <BookOpen className="mx-auto size-10 text-brand/60 mb-3" />
              <h3 className="text-base font-semibold text-ink">No custom entries yet</h3>
              <p className="mt-1 text-sm text-ink-muted">
                Add custom FAQs or resolve unanswered user questions to grow the AI Knowledge Base.
              </p>
            </div>
          ) : (
            knowledge.map((item) => (
              <div
                key={item.id || item._id}
                className="flex items-start justify-between gap-4 rounded-[16px] border border-border bg-surface p-4"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-brand-tint px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                      {item.category || "faq"}
                    </span>
                    <span className="text-[11px] text-ink-muted">
                      {item.source_type} · {item.last_indexed_at ? "Indexed" : "Pending index"}
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-ink">{item.title}</h4>
                  <p className="text-xs text-ink-muted whitespace-pre-wrap line-clamp-3">
                    {item.content}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteKnowledge(item.id || item._id)}
                  aria-label="Delete knowledge item"
                  className="rounded-lg p-2 text-ink-muted hover:bg-brand-danger/10 hover:text-brand-danger cursor-pointer"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Resolve Gap Modal */}
      {resolvingGap && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-[20px] border border-border bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-ink">Add Answer &amp; Train AI</h3>
              <button
                type="button"
                onClick={() => setResolvingGap(null)}
                className="rounded-full p-1.5 text-ink-muted hover:bg-soft cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="mb-4 rounded-xl bg-soft p-3 text-sm font-medium text-ink">
              Question: &ldquo;{resolvingGap.question}&rdquo;
            </p>
            <form onSubmit={handleResolveSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">Category</label>
                <input
                  type="text"
                  value={resolveCategory}
                  onChange={(e) => setResolveCategory(e.target.value)}
                  className="h-9 w-full rounded-[10px] border border-border bg-canvas px-3 text-sm text-ink"
                />
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-ink">
                    Official Mentora Answer (immediately embedded into Qdrant)
                  </label>
                  <button
                    type="button"
                    onClick={() => handleAiDraftGap(resolvingGap)}
                    disabled={draftingAi}
                    className="inline-flex items-center gap-1 rounded-md border border-brand/30 bg-brand-tint/60 px-2.5 py-1 text-[11px] font-semibold text-brand hover:bg-brand hover:text-brand-foreground disabled:opacity-50 cursor-pointer"
                  >
                    {draftingAi ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : (
                      <Sparkles className="size-3" />
                    )}
                    {draftingAi ? "Drafting..." : "AI Draft Answer"}
                  </button>
                </div>
                {draftNote && (
                  <p className="mb-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 px-2.5 py-1.5 text-[11px] text-amber-800 dark:text-amber-200">
                    Note to verify: {draftNote}
                  </p>
                )}
                <textarea
                  rows={5}
                  required
                  value={resolveAnswer}
                  onChange={(e) => setResolveAnswer(e.target.value)}
                  placeholder="Write the accurate, verified answer so the AI Advisor can answer this question next time..."
                  className="w-full rounded-[12px] border border-border bg-canvas p-3 text-sm text-ink focus:border-brand focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResolvingGap(null)}
                  className="h-9 rounded-[10px] border border-border px-4 text-sm font-semibold text-ink-muted hover:text-ink cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-brand px-4 text-sm font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-50 cursor-pointer"
                >
                  {submitting && <Loader2 className="size-3.5 animate-spin" />}
                  Save &amp; Embed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Custom Knowledge Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-[20px] border border-border bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-ink">Add Knowledge Base Entry</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-full p-1.5 text-ink-muted hover:bg-soft cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <form onSubmit={handleAddKnowledge} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">Title / Question</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., How do promotional coupons work?"
                  className="h-10 w-full rounded-[10px] border border-border bg-canvas px-3 text-sm text-ink focus:border-brand focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">Category</label>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="h-9 w-full rounded-[10px] border border-border bg-canvas px-3 text-sm text-ink"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">Answer / Policy Content</label>
                <textarea
                  rows={5}
                  required
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Write clear, factual information about Mentora..."
                  className="w-full rounded-[12px] border border-border bg-canvas p-3 text-sm text-ink focus:border-brand focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="h-9 rounded-[10px] border border-border px-4 text-sm font-semibold text-ink-muted hover:text-ink cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-brand px-4 text-sm font-semibold text-brand-foreground hover:bg-brand-hover disabled:opacity-50 cursor-pointer"
                >
                  {submitting && <Loader2 className="size-3.5 animate-spin" />}
                  Add &amp; Index
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
