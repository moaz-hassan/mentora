"use client";

import { useRouter, useParams } from "next/navigation";
import { toast } from "sonner";
import { Sparkles, Loader2, Copy, ShieldAlert } from "lucide-react";
import { useAdminReportDetail } from "@/hooks/admin/useAdminReports";

export default function ReportDetailPage() {
  const router = useRouter();
  const params = useParams();
  const reportId = params.id;

  const {
    report,
    aiSummary,
    ragInvestigation,
    loadingInvestigation,
    loading,
    updating,
    fetchAISummary,
    handleRagInvestigate,
    updateStatus,
  } = useAdminReportDetail(reportId);

  if (loading) {
    return (
      <div className="p-6">
        <p className="text-gray-600">Loading report...</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="p-6">
        <p className="text-red-600">Report not found</p>
      </div>
    );
  }

  const getSeverityColor = (severity) => {
    const colors = {
      low: "bg-green-100 text-green-800",
      medium: "bg-yellow-100 text-yellow-800",
      high: "bg-orange-100 text-orange-800",
      critical: "bg-red-100 text-red-800",
    };
    return colors[severity] || colors.medium;
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <button
        onClick={() => router.back()}
        className="mb-4 text-blue-600 hover:text-blue-800 flex items-center"
      >
        ← Back to Reports
      </button>

      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{report.title}</h1>
            <p className="text-sm text-gray-500 mt-1">
              Report ID: {report.id}
            </p>
          </div>
          <span className={`px-3 py-1 text-sm font-medium rounded ${getSeverityColor(report.ai_severity)}`}>
            {report.ai_severity} severity
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <p className="text-sm text-gray-600">Reporter</p>
            <p className="font-medium">
              {report.Reporter?.first_name} {report.Reporter?.last_name}
            </p>
            <p className="text-sm text-gray-500">{report.Reporter?.email}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Submitted</p>
            <p className="font-medium">
              {new Date(report.createdAt).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Content Type</p>
            <p className="font-medium capitalize">{report.content_type}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">AI Category</p>
            <p className="font-medium">{report.ai_category || "N/A"}</p>
          </div>
        </div>

        {report.content_reference && report.contentDetails && (
          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm font-medium text-blue-900 mb-2">Reported Content</p>
            <p className="text-sm text-blue-800">
              {report.contentDetails.title || report.contentDetails.name}
            </p>
            <button
              onClick={() => {
                
                const routes = {
                  course: `/courses/${report.content_reference}`,
                  lesson: `/lessons/${report.content_reference}`,
                  quiz: `/quizzes/${report.content_reference}`,
                };
                if (routes[report.content_type]) {
                  router.push(routes[report.content_type]);
                }
              }}
              className="mt-2 text-sm text-blue-600 hover:text-blue-800 underline"
            >
              View Content →
            </button>
          </div>
        )}

        <div className="mb-6">
          <p className="text-sm font-medium text-gray-700 mb-2">Description</p>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-gray-800 whitespace-pre-wrap">{report.description}</p>
          </div>
        </div>

        {report.ai_reasoning && (
          <div className="mb-6">
            <p className="text-sm font-medium text-gray-700 mb-2">AI Analysis</p>
            <div className="p-4 bg-purple-50 rounded-lg">
              <p className="text-gray-800">{report.ai_reasoning}</p>
            </div>
          </div>
        )}

        <div className="mb-6">
          <p className="text-sm font-medium text-gray-700 mb-2">Update Status</p>
          <div className="flex space-x-2">
            <button
              onClick={() => updateStatus("pending")}
              disabled={updating || report.status === "pending"}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Pending
            </button>
            <button
              onClick={() => updateStatus("in-review")}
              disabled={updating || report.status === "in-review"}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              In Review
            </button>
            <button
              onClick={() => updateStatus("resolved")}
              disabled={updating || report.status === "resolved"}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Resolved
            </button>
            <button
              onClick={() => updateStatus("dismissed")}
              disabled={updating || report.status === "dismissed"}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Dismissed
            </button>
          </div>
        </div>

        {report.Reviewer && (
          <div className="text-sm text-gray-600">
            <p>
              Reviewed by {report.Reviewer.first_name} {report.Reviewer.last_name} on{" "}
              {new Date(report.reviewed_at).toLocaleString()}
            </p>
          </div>
        )}
      </div>

      {aiSummary ? (
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">AI Insights</h2>
          
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Summary</h3>
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-gray-800">{aiSummary.summary}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">Recommendations</h3>
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-gray-800 whitespace-pre-wrap">{aiSummary.recommendations}</p>
            </div>
          </div>
        </div>
      ) : null}

      {/* On-Demand RAG Policy Investigation & Draft Response */}
      {ragInvestigation && (
        <div className="bg-white dark:bg-surface rounded-xl border border-brand/25 shadow-lg p-6 mb-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="size-5 text-brand" />
              <h2 className="text-lg font-bold text-gray-900 dark:text-ink">
                AI Policy Investigation &amp; Action Plan (RAG)
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full capitalize ${getSeverityColor(ragInvestigation.severityAssessment)}`}>
                Severity: {ragInvestigation.severityAssessment}
              </span>
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-brand-tint text-brand capitalize">
                Suggested Status: {ragInvestigation.recommendedStatus}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-lg bg-gray-50 dark:bg-canvas border border-border">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Summary</p>
              <p className="text-gray-800 dark:text-ink">{ragInvestigation.summary}</p>
            </div>
            <div className="p-4 rounded-lg bg-gray-50 dark:bg-canvas border border-border">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Policy Alignment</p>
              <p className="text-gray-800 dark:text-ink">{ragInvestigation.policyAlignment}</p>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-brand-tint/30 border border-brand/20 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand mb-1">Recommended Moderation Action</p>
            <p className="text-gray-900 dark:text-ink">{ragInvestigation.recommendedAction}</p>
          </div>

          {ragInvestigation.draftResponseToReporter && (
            <div className="p-4 rounded-lg bg-gray-50 dark:bg-canvas border border-border space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Draft Response to Reporter
                </p>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(ragInvestigation.draftResponseToReporter);
                    toast.success("Draft response copied!");
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline cursor-pointer"
                >
                  <Copy className="size-3.5" /> Copy Draft
                </button>
              </div>
              <p className="text-sm text-gray-800 dark:text-ink whitespace-pre-wrap">
                {ragInvestigation.draftResponseToReporter}
              </p>
            </div>
          )}

          {ragInvestigation.internalNoteDraft && (
            <p className="text-xs text-gray-500 border-t border-border pt-3">
              <span className="font-semibold text-gray-700 dark:text-ink">Internal Audit Note:</span>{" "}
              {ragInvestigation.internalNoteDraft}
            </p>
          )}
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3">
        {!aiSummary && (
          <button
            onClick={fetchAISummary}
            className="flex items-center px-5 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 shadow-sm transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Generate AI Insights
          </button>
        )}
        <button
          type="button"
          onClick={handleRagInvestigate}
          disabled={loadingInvestigation}
          className="flex items-center gap-2 px-5 py-2.5 bg-brand text-brand-foreground rounded-lg hover:bg-brand-hover shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
        >
          {loadingInvestigation ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Sparkles className="size-4" />
          )}
          {loadingInvestigation
            ? "Investigating..."
            : ragInvestigation
            ? "Re-run AI Investigation"
            : "AI Investigate & Draft Action (RAG)"}
        </button>
      </div>
    </div>
  );
}
